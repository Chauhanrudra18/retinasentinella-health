import { Link } from "@tanstack/react-router";
import { ArrowLeft, Printer } from "lucide-react";
import type { LesionType, Screening } from "@/lib/types";
import { LESION_META } from "@/lib/types";
import { Badge, Button, Card, CardHeader } from "@/components/ui/primitives";
import { FundusViewer, LesionLegend } from "@/components/FundusViewer";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border py-2 last:border-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-right text-xs font-medium text-foreground">{value}</span>
    </div>
  );
}

export function ScreeningReport({ screening }: { screening: Screening }) {
  const a = screening.analysis;
  const detected = (Object.keys(a.lesionAnalysis.summary) as LesionType[]).filter(
    (t) => a.lesionAnalysis.summary[t].detected,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-foreground">RetinaSentinella Screening Report</h2>
          <p className="text-xs text-muted-foreground">
            Case {screening.id} · Generated {screening.createdAt} · Mumbai Central Screening Centre
          </p>
        </div>
        <div className="no-print flex gap-2">
          <Button variant="outline" onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print Report
          </Button>
          <Link to="/">
            <Button variant="primary">
              <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-5">
          <Card>
            <CardHeader title="Patient Information" />
            <div className="px-5 py-3">
              <Row label="Patient ID" value={screening.patient.patientId} />
              <Row label="Name" value={screening.patient.name} />
              <Row label="Age / Gender" value={`${screening.patient.age} · ${screening.patient.gender}`} />
              <Row label="Diabetes Duration" value={screening.patient.diabetesDuration} />
              <Row label="Contact" value={screening.patient.contact} />
              <Row label="Previous Screening" value={screening.patient.previousScreening || "—"} />
              <Row label="Eye" value={`${screening.eye} eye`} />
            </div>
          </Card>

          <Card>
            <CardHeader title="Image Quality" />
            <div className="px-5 py-3">
              <Row
                label="Overall"
                value={<Badge tone={a.quality.suitable ? "success" : "danger"}>{a.quality.status}</Badge>}
              />
              <Row label="Sharpness" value={`${a.quality.sharpness}%`} />
              <Row label="Brightness" value={`${a.quality.brightness}%`} />
              <Row label="Field Definition" value={`${a.quality.fieldDefinition}%`} />
              <Row label="Artifacts" value={a.quality.artifacts} />
              <Row label="Source Image" value={screening.imageName} />
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader title="Fundus Image & Lesion Evidence" />
            <div className="grid gap-4 p-5 sm:grid-cols-2">
              <FundusViewer
                src={screening.imageUrl}
                layers={{ lesions: false, segmentation: false, gradcam: false, labels: false }}
                compact
                caption="Original"
              />
              <FundusViewer
                src={screening.imageUrl}
                lesions={a.lesionAnalysis.lesions}
                layers={{ lesions: true, segmentation: true, gradcam: false, labels: false }}
                compact
                caption="AI evidence"
              />
              <div className="sm:col-span-2">
                <LesionLegend />
              </div>
            </div>
          </Card>

          <div className="grid gap-5 sm:grid-cols-2">
            <Card>
              <CardHeader title="DR Classification" />
              <div className="px-5 py-3">
                <Row label="Grade" value={a.classification.grade} />
                <Row label="Interpretation" value={a.classification.label} />
                <Row label="AI Confidence" value={`${Math.round(a.classification.confidence * 100)}%`} />
                <Row label="Model" value={a.classification.model} />
              </div>
            </Card>

            <Card>
              <CardHeader title="Lesion Findings" />
              <div className="px-5 py-3">
                {detected.length ? (
                  detected.map((t) => (
                    <Row
                      key={t}
                      label={LESION_META[t].label}
                      value={`${a.lesionAnalysis.summary[t].count} regions · ${Math.round(
                        a.lesionAnalysis.summary[t].confidence * 100,
                      )}%`}
                    />
                  ))
                ) : (
                  <Row label="Lesions" value="No lesion evidence detected" />
                )}
              </div>
            </Card>

            <Card>
              <CardHeader title="Segmentation Evidence" />
              <div className="px-5 py-3">
                <Row label="Dice Score" value={a.segmentation.dice.toFixed(2)} />
                <Row label="IoU" value={a.segmentation.iou.toFixed(2)} />
                <Row label="Precision" value={a.segmentation.precision.toFixed(2)} />
                <Row label="Recall" value={a.segmentation.recall.toFixed(2)} />
              </div>
            </Card>

            <Card>
              <CardHeader title="Explainability" />
              <div className="px-5 py-3">
                {a.explainability.shap.map((f) => (
                  <Row key={f.feature} label={f.feature} value={f.level} />
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader title="Consistency & Re-check" />
              <div className="px-5 py-3">
                <Row
                  label="Consistency Check"
                  value={
                    a.consistency.status === "consistent" ? (
                      <Badge tone="success">✓ Consistent</Badge>
                    ) : (
                      <Badge tone="danger">⚠ Clinical Review Required</Badge>
                    )
                  }
                />
                <Row
                  label="Re-check"
                  value={
                    a.consistency.recheckAttempts
                      ? `Completed (${a.consistency.recheckAttempts}/1)`
                      : "Not Required"
                  }
                />
                <Row label="Model 1" value={a.consistency.model1} />
                <Row label="Model 2" value={a.consistency.model2} />
              </div>
            </Card>

            <Card>
              <CardHeader title="Clinical Review & Follow-up" />
              <div className="px-5 py-3">
                <Row
                  label="Review Status"
                  value={
                    screening.reviewStatus === "completed"
                      ? "Review completed"
                      : screening.reviewStatus === "pending"
                        ? "Pending human clinical review"
                        : screening.reviewStatus === "in_review"
                          ? "In review"
                          : "Not required"
                  }
                />
                <Row label="Decision" value={screening.decision ?? "—"} />
                <Row label="Clinical Assessment" value={screening.assessment ?? "—"} />
                <Row label="Clinician Notes" value={screening.notes ?? "—"} />
                <Row label="Follow-up" value={screening.followUp} />
              </div>
            </Card>
          </div>

          <div className="rounded-xl border border-warning/30 bg-warning/10 px-4 py-3 text-xs text-warning-foreground">
            AI-assisted screening result — not a standalone diagnosis. Demo AI analysis generated by the
            prototype inference layer; results are not medically validated.
          </div>
        </div>
      </div>
    </div>
  );
}
