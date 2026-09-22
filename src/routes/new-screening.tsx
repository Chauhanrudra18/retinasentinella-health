import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileUp,
  Loader2,
  RefreshCw,
  ScanEye,
  ShieldAlert,
  UserRound,
} from "lucide-react";
import type { AnalysisResult, PatientInfo, QualityResult, Screening } from "@/lib/types";
import { useApp, DEMO_FUNDUS } from "@/state/AppStore";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  DemoTag,
  Field,
  Meter,
  PageHeader,
  inputClass,
} from "@/components/ui/primitives";
import {
  DRClassificationCard,
  ExplainabilitySection,
  FundusEvidence,
  LesionAnalysisCard,
  SegmentationSection,
} from "@/components/AnalysisSection";
import { ScreeningReport } from "@/components/ScreeningReport";
import {
  runQualityAssessment,
  runRecheck,
  runScreening,
  type ImageRef,
} from "@/services/demoInference";

export const Route = createFileRoute("/new-screening")({
  head: () => ({
    meta: [
      { title: "New Screening — RetinaSentinella" },
      {
        name: "description",
        content:
          "Capture patient details, upload a fundus image and run the explainable AI screening workflow.",
      },
      { property: "og:title", content: "New Screening — RetinaSentinella" },
      {
        property: "og:description",
        content:
          "Capture patient details, upload a fundus image and run the explainable AI screening workflow.",
      },
    ],
  }),
  component: NewScreening,
});

type Step = "patient" | "upload" | "quality" | "analysis" | "report";

const STEPS: { id: Step; label: string }[] = [
  { id: "patient", label: "Patient Details" },
  { id: "upload", label: "Image Upload" },
  { id: "quality", label: "Quality Check" },
  { id: "analysis", label: "AI Analysis" },
  { id: "report", label: "Report" },
];

const emptyPatient: PatientInfo = {
  patientId: "",
  name: "",
  age: "",
  gender: "Female",
  diabetesDuration: "",
  contact: "",
  previousScreening: "",
};

const PIPELINE = [
  "Image quality assessment",
  "DR classification (Model 1)",
  "Lesion analysis (Model 2)",
  "Lesion segmentation",
  "Explainability (Grad-CAM / SHAP)",
  "Consistency verification",
];

function NewScreening() {
  const { addScreening, offline } = useApp();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>("patient");
  const [patient, setPatient] = useState<PatientInfo>(emptyPatient);
  const [errors, setErrors] = useState<{ patientId?: string; name?: string; age?: string }>({});
  const [eye, setEye] = useState<"Right" | "Left">("Right");

  const [image, setImage] = useState<ImageRef | null>(null);
  const [quality, setQuality] = useState<QualityResult | null>(null);
  const [checking, setChecking] = useState(false);

  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);
  const [rechecking, setRechecking] = useState(false);
  const [saved, setSaved] = useState<Screening | null>(null);

  const stepIndex = STEPS.findIndex((s) => s.id === step);
  const set = (k: keyof PatientInfo, v: string) => setPatient((p) => ({ ...p, [k]: v }));

  const caseId = useMemo(
    () => `${patient.patientId || "RS-NEW"}-${String(Date.now()).slice(-3)}`,
    [patient.patientId],
  );

  function submitPatient() {
    const e: { patientId?: string; name?: string; age?: string } = {};
    if (!patient.patientId.trim()) e.patientId = "Patient ID is required";
    if (!patient.name.trim()) e.name = "Patient name is required";
    if (!patient.age.trim()) e.age = "Age is required";
    else if (Number.isNaN(Number(patient.age)) || Number(patient.age) <= 0)
      e.age = "Enter a valid age";
    setErrors(e);
    if (Object.keys(e).length === 0) setStep("upload");
  }

  function pickFile(f: File) {
    setQuality(null);
    setAnalysis(null);
    setImage({ name: f.name, size: f.size, url: URL.createObjectURL(f) });
  }

  function pickDemo(url: string, i: number) {
    setQuality(null);
    setAnalysis(null);
    setImage({ name: `demo-fundus-${i + 1}.jpg`, size: 2_400_000 + i * 1111, url });
  }

  async function checkQuality() {
    if (!image) return;
    setChecking(true);
    setStep("quality");
    const q = await runQualityAssessment(image);
    setQuality(q);
    setChecking(false);
  }

  async function analyse() {
    if (!image || !quality) return;
    setRunning(true);
    setStep("analysis");
    setProgress(0);
    const timer = setInterval(() => setProgress((p) => Math.min(95, p + 4)), 190);
    const result = await runScreening(image, quality);
    clearInterval(timer);
    setProgress(100);
    setAnalysis(result);
    setRunning(false);
  }

  async function recheck() {
    if (!image || !analysis) return;
    setRechecking(true);
    const { resolved } = await runRecheck(image);
    setAnalysis({
      ...analysis,
      consistency: {
        ...analysis.consistency,
        recheckAttempts: 1,
        recheckResolved: resolved,
        status: resolved ? "consistent" : "conflict",
        message: resolved
          ? "Re-check resolved the disagreement. Result is now consistent."
          : "Re-check did not resolve the disagreement. Mandatory clinical review.",
      },
    });
    setRechecking(false);
  }

  function saveAndReport() {
    if (!image || !analysis) return;
    const conflict = analysis.consistency.status === "conflict";
    const grade = analysis.classification.grade;
    const screening: Screening = {
      id: caseId,
      patient,
      eye,
      imageUrl: image.url,
      imageName: image.name,
      imageSize: `${(image.size / 1_048_576).toFixed(1)} MB`,
      resolution: "1024 × 1024",
      createdAt: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      analysis,
      reviewStatus: conflict || grade === "R3" || grade === "R2" ? "pending" : "not_required",
      priority: conflict || grade === "R3" ? "High" : grade === "R2" ? "Medium" : "Low",
      followUp:
        grade === "R3"
          ? "Urgent ophthalmology referral"
          : grade === "R2"
            ? "Review in 6 months"
            : "Annual screening",
      synced: !offline,
    };
    addScreening(screening);
    setSaved(screening);
    setStep("report");
  }

  return (
    <div>
      <PageHeader
        title="New Screening"
        subtitle={`Case ${caseId} · ${eye} eye`}
        action={<DemoTag label="Demo Inference Layer" />}
      />

      <ol className="no-print mb-6 flex flex-wrap items-center gap-2">
        {STEPS.map((s, i) => {
          const state = i < stepIndex ? "done" : i === stepIndex ? "active" : "todo";
          return (
            <li
              key={s.id}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${
                state === "active"
                  ? "border-primary/30 bg-primary/10 text-primary"
                  : state === "done"
                    ? "border-success/25 bg-success/10 text-success"
                    : "border-border bg-card text-muted-foreground"
              }`}
            >
              <span className="tabular-nums">{i + 1}</span>
              {s.label}
            </li>
          );
        })}
      </ol>

      {step === "patient" ? (
        <Card className="max-w-3xl">
          <CardHeader
            title="Patient Details"
            subtitle="Recorded locally on this workstation"
            icon={<UserRound className="h-4 w-4" />}
          />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Patient ID *" error={errors.patientId}>
              <input
                className={inputClass}
                placeholder="RS-1030"
                value={patient.patientId}
                onChange={(e) => set("patientId", e.target.value)}
              />
            </Field>
            <Field label="Full Name *" error={errors.name}>
              <input
                className={inputClass}
                placeholder="Patient name"
                value={patient.name}
                onChange={(e) => set("name", e.target.value)}
              />
            </Field>
            <Field label="Age *" error={errors.age}>
              <input
                className={inputClass}
                placeholder="54"
                value={patient.age}
                onChange={(e) => set("age", e.target.value)}
              />
            </Field>
            <Field label="Gender">
              <select
                className={inputClass}
                value={patient.gender}
                onChange={(e) => set("gender", e.target.value)}
              >
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
              </select>
            </Field>
            <Field label="Diabetes Duration">
              <input
                className={inputClass}
                placeholder="9 years"
                value={patient.diabetesDuration}
                onChange={(e) => set("diabetesDuration", e.target.value)}
              />
            </Field>
            <Field label="Contact Number">
              <input
                className={inputClass}
                placeholder="+91 98200 11234"
                value={patient.contact}
                onChange={(e) => set("contact", e.target.value)}
              />
            </Field>
            <Field label="Previous Screening Date">
              <input
                className={inputClass}
                placeholder="12 Jun 2026"
                value={patient.previousScreening}
                onChange={(e) => set("previousScreening", e.target.value)}
              />
            </Field>
            <Field label="Eye">
              <select
                className={inputClass}
                value={eye}
                onChange={(e) => setEye(e.target.value as "Right" | "Left")}
              >
                <option>Right</option>
                <option>Left</option>
              </select>
            </Field>
          </div>
          <div className="flex justify-end border-t border-border px-5 py-4">
            <Button onClick={submitPatient}>Continue to Image Upload</Button>
          </div>
        </Card>
      ) : null}

      {step === "upload" ? (
        <Card className="max-w-3xl">
          <CardHeader
            title="Fundus Image Upload"
            subtitle="JPEG or PNG retinal image — stored locally for this demo"
            icon={<FileUp className="h-4 w-4" />}
          />
          <div className="space-y-5 p-5">
            <button
              onClick={() => fileRef.current?.click()}
              className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-6 py-10 text-center hover:bg-muted"
            >
              <FileUp className="h-6 w-6 text-muted-foreground" />
              <span className="text-sm font-medium text-foreground">
                Click to select a fundus image
              </span>
              <span className="text-xs text-muted-foreground">JPG or PNG, up to 10 MB</span>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) pickFile(f);
              }}
            />

            <div>
              <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Or use a demo fundus image
              </p>
              <div className="grid grid-cols-4 gap-3">
                {DEMO_FUNDUS.map((url, i) => (
                  <button
                    key={url}
                    onClick={() => pickDemo(url, i)}
                    className={`overflow-hidden rounded-lg border-2 transition ${
                      image?.url === url ? "border-accent" : "border-transparent hover:border-border"
                    }`}
                  >
                    <img src={url} alt={`Demo fundus ${i + 1}`} className="aspect-square w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {image ? (
              <div className="flex items-center gap-4 rounded-lg border border-border p-3">
                <img src={image.url} alt="Selected fundus" className="h-16 w-16 rounded-md object-cover" />
                <div className="text-xs">
                  <p className="font-medium text-foreground">{image.name}</p>
                  <p className="text-muted-foreground">
                    {(image.size / 1_048_576).toFixed(1)} MB · 1024 × 1024
                  </p>
                </div>
              </div>
            ) : null}
          </div>
          <div className="flex justify-between border-t border-border px-5 py-4">
            <Button variant="outline" onClick={() => setStep("patient")}>
              Back
            </Button>
            <Button disabled={!image} onClick={checkQuality}>
              <ScanEye className="h-4 w-4" /> Run Quality Check
            </Button>
          </div>
        </Card>
      ) : null}

      {step === "quality" ? (
        <Card className="max-w-3xl">
          <CardHeader
            title="Image Quality Assessment"
            subtitle="Quality gate — poor images are rejected before grading"
            action={<DemoTag label="Demo Quality Model" />}
          />
          <div className="space-y-5 p-5">
            {checking || !quality ? (
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Assessing sharpness, illumination and field
                definition…
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  {quality.suitable ? (
                    <Badge tone="success">
                      <CheckCircle2 className="h-3 w-3" /> {quality.status}
                    </Badge>
                  ) : (
                    <Badge tone="danger">
                      <ShieldAlert className="h-3 w-3" /> INSUFFICIENT
                    </Badge>
                  )}
                  <span className="text-sm text-muted-foreground">
                    Overall quality score {quality.score}%
                  </span>
                </div>
                {(
                  [
                    ["Sharpness", quality.sharpness],
                    ["Brightness", quality.brightness],
                    ["Field Definition", quality.fieldDefinition],
                  ] as const
                ).map(([label, value]) => (
                  <div key={label}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-medium text-foreground">{value}%</span>
                    </div>
                    <Meter value={value} tone={value > 75 ? "success" : "warning"} />
                  </div>
                ))}
                {!quality.suitable ? (
                  <div className="flex gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span>
                      Image rejected: {quality.reason}. Re-capture the image before AI analysis.
                    </span>
                  </div>
                ) : null}
              </>
            )}
          </div>
          <div className="flex justify-between border-t border-border px-5 py-4">
            <Button variant="outline" onClick={() => setStep("upload")}>
              Re-upload Image
            </Button>
            <Button disabled={!quality?.suitable} onClick={analyse}>
              Proceed to AI Analysis
            </Button>
          </div>
        </Card>
      ) : null}

      {step === "analysis" ? (
        <div className="space-y-5">
          <Card>
            <CardHeader title="AI Screening Pipeline" subtitle={`Case ${caseId}`} action={<DemoTag />} />
            <div className="space-y-4 p-5">
              <Meter value={progress} tone={progress === 100 ? "success" : "info"} />
              <div className="grid gap-2 sm:grid-cols-2">
                {PIPELINE.map((label, i) => {
                  const done = progress >= ((i + 1) / PIPELINE.length) * 100 || !!analysis;
                  return (
                    <div key={label} className="flex items-center gap-2 text-xs">
                      {done ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
                      )}
                      <span className={done ? "text-foreground" : "text-muted-foreground"}>{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>

          {analysis && image ? (
            <>
              <div className="grid gap-5 lg:grid-cols-2">
                <DRClassificationCard analysis={analysis} />
                <LesionAnalysisCard analysis={analysis} />
              </div>
              <FundusEvidence src={image.url} analysis={analysis} />
              <SegmentationSection src={image.url} analysis={analysis} />
              <ExplainabilitySection src={image.url} analysis={analysis} />

              <Card>
                <CardHeader
                  title="Consistency Verification"
                  subtitle="Cross-check between grading and lesion evidence"
                  action={<DemoTag label="Demo Safety Layer" />}
                />
                <div className="space-y-4 p-5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-border p-3">
                      <p className="text-[11px] text-muted-foreground">Model 1 — Classification</p>
                      <p className="text-sm font-medium text-foreground">{analysis.consistency.model1}</p>
                    </div>
                    <div className="rounded-lg border border-border p-3">
                      <p className="text-[11px] text-muted-foreground">Model 2 — Lesion Evidence</p>
                      <p className="text-sm font-medium text-foreground">{analysis.consistency.model2}</p>
                    </div>
                  </div>
                  <div
                    className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
                      analysis.consistency.status === "consistent"
                        ? "border-success/25 bg-success/10 text-success"
                        : "border-destructive/30 bg-destructive/10 text-destructive"
                    }`}
                  >
                    {analysis.consistency.status === "consistent" ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 shrink-0" />
                    )}
                    <span>{analysis.consistency.message}</span>
                  </div>
                  {analysis.consistency.status === "conflict" ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        variant="outline"
                        disabled={rechecking || analysis.consistency.recheckAttempts >= 1}
                        onClick={recheck}
                      >
                        {rechecking ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <RefreshCw className="h-4 w-4" />
                        )}
                        Run Controlled Re-check ({analysis.consistency.recheckAttempts}/1)
                      </Button>
                      {analysis.consistency.recheckAttempts >= 1 ? (
                        <span className="text-xs text-muted-foreground">
                          Re-check limit reached — case routed for mandatory clinical review.
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </Card>

              <div className="flex flex-wrap justify-end gap-3">
                <Button variant="outline" onClick={() => setStep("quality")}>
                  Back
                </Button>
                <Button onClick={saveAndReport}>Save & Generate Report</Button>
              </div>
            </>
          ) : null}
        </div>
      ) : null}

      {step === "report" && saved ? (
        <div className="space-y-4">
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-success/25 bg-success/10 px-4 py-3 text-sm text-success">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" /> Screening {saved.id} saved{" "}
              {saved.synced ? "and synced" : "locally (pending sync)"}.
            </span>
            <Button variant="outline" onClick={() => navigate({ to: "/history" })}>
              Go to Screening History
            </Button>
          </div>
          <ScreeningReport screening={saved} />
        </div>
      ) : null}
    </div>
  );
}
