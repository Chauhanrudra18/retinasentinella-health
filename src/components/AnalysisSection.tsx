import { useState } from "react";
import { Activity, Brain, CheckCircle2, Layers, ScanSearch, XCircle } from "lucide-react";
import type { AnalysisResult, LesionType } from "@/lib/types";
import { LESION_META } from "@/lib/types";
import { Badge, Card, CardHeader, DemoTag, Meter } from "@/components/ui/primitives";
import { FundusViewer, LayerToggle, LesionLegend } from "@/components/FundusViewer";

const gradeTone = (g: string) => (g === "R0" ? "success" : g === "R1" ? "info" : g === "R2" ? "warning" : "danger");

export function DRClassificationCard({ analysis }: { analysis: AnalysisResult }) {
  const c = analysis.classification;
  return (
    <Card>
      <CardHeader
        title="DR Classification"
        subtitle="Model 1 — grading network"
        icon={<Brain className="h-4 w-4" />}
        action={<DemoTag />}
      />
      <div className="space-y-4 p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-primary text-2xl font-bold text-primary-foreground">
            {c.grade}
          </div>
          <div>
            <p className="text-base font-semibold text-foreground">{c.label}</p>
            <Badge tone={gradeTone(c.grade) as never}>Grade {c.grade}</Badge>
          </div>
        </div>
        <div>
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-muted-foreground">Confidence</span>
            <span className="font-semibold text-foreground">{Math.round(c.confidence * 100)}%</span>
          </div>
          <Meter value={c.confidence * 100} tone="info" />
        </div>
        <dl className="grid grid-cols-2 gap-3 border-t border-border pt-3 text-xs">
          <div>
            <dt className="text-muted-foreground">Model</dt>
            <dd className="font-medium text-foreground">{c.model}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Status</dt>
            <dd className="font-medium text-success">Analysis Complete</dd>
          </div>
        </dl>
      </div>
    </Card>
  );
}

export function LesionAnalysisCard({ analysis }: { analysis: AnalysisResult }) {
  const s = analysis.lesionAnalysis.summary;
  const order: LesionType[] = ["microaneurysm", "hemorrhage", "exudate", "cotton_wool"];
  return (
    <Card>
      <CardHeader
        title="Lesion Analysis"
        subtitle="Model 2 — lesion detection network"
        icon={<ScanSearch className="h-4 w-4" />}
        action={<DemoTag />}
      />
      <div className="divide-y divide-border">
        {order.map((t) => {
          const item = s[t];
          return (
            <div key={t} className="flex items-center justify-between gap-4 px-5 py-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 rounded-full border border-black/15"
                  style={{ backgroundColor: LESION_META[t].color }}
                />
                <div>
                  <p className="text-sm font-medium text-foreground">{LESION_META[t].label}s</p>
                  <p className="text-[11px] text-muted-foreground">
                    {item.detected ? `${item.count} region(s) detected` : "No evidence found"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {item.detected ? (
                  <span className="text-xs font-semibold text-foreground tabular-nums">
                    {Math.round(item.confidence * 100)}%
                  </span>
                ) : null}
                {item.detected ? (
                  <Badge tone="warning">
                    <CheckCircle2 className="h-3 w-3" /> Detected
                  </Badge>
                ) : (
                  <Badge tone="neutral">
                    <XCircle className="h-3 w-3" /> Not Detected
                  </Badge>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function FundusEvidence({
  src,
  analysis,
  title = "Fundus Image with AI Lesion Evidence",
}: {
  src: string;
  analysis: AnalysisResult;
  title?: string;
}) {
  const [layers, setLayers] = useState({
    lesions: true,
    segmentation: false,
    gradcam: false,
    labels: false,
  });
  return (
    <Card>
      <CardHeader
        title={title}
        subtitle="Overlays are positioned in image coordinates and scale with the viewer"
        icon={<Layers className="h-4 w-4" />}
        action={<DemoTag label="Demo AI Visualization" />}
      />
      <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_240px]">
        <FundusViewer
          src={src}
          lesions={analysis.lesionAnalysis.lesions}
          explainability={analysis.explainability}
          layers={layers}
          caption={layers.lesions || layers.segmentation ? "AI overlay active" : "Original"}
        />
        <div className="space-y-5">
          <div className="space-y-2.5">
            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              Overlays
            </p>
            <LayerToggle
              label="Show Lesions"
              checked={layers.lesions}
              onChange={(v) => setLayers((p) => ({ ...p, lesions: v }))}
            />
            <LayerToggle
              label="Show Segmentation"
              checked={layers.segmentation}
              onChange={(v) => setLayers((p) => ({ ...p, segmentation: v }))}
            />
            <LayerToggle
              label="Show Grad-CAM"
              checked={layers.gradcam}
              onChange={(v) => setLayers((p) => ({ ...p, gradcam: v }))}
            />
            <LayerToggle
              label="Show Labels"
              checked={layers.labels}
              onChange={(v) => setLayers((p) => ({ ...p, labels: v }))}
            />
          </div>
          <div className="space-y-2 border-t border-border pt-4">
            <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              Legend
            </p>
            <LesionLegend />
          </div>
        </div>
      </div>
    </Card>
  );
}

export function SegmentationSection({ src, analysis }: { src: string; analysis: AnalysisResult }) {
  const seg = analysis.segmentation;
  const metrics = [
    ["Dice Score", seg.dice],
    ["IoU", seg.iou],
    ["Precision", seg.precision],
    ["Recall", seg.recall],
  ] as const;
  return (
    <Card>
      <CardHeader
        title="Pixel-Level Lesion Segmentation"
        subtitle="Original image versus semi-transparent lesion masks"
        icon={<Layers className="h-4 w-4" />}
        action={<DemoTag label="Demo Evaluation Metrics" />}
      />
      <div className="space-y-5 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">Original Fundus Image</p>
            <FundusViewer
              src={src}
              layers={{ lesions: false, segmentation: false, gradcam: false, labels: false }}
              compact
            />
          </div>
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">Segmentation Overlay</p>
            <FundusViewer
              src={src}
              lesions={analysis.lesionAnalysis.lesions}
              layers={{ lesions: false, segmentation: true, gradcam: false, labels: false }}
              compact
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {metrics.map(([label, value]) => (
            <div key={label} className="rounded-lg border border-border bg-muted/40 p-3">
              <p className="text-[11px] text-muted-foreground">{label}</p>
              <p className="text-lg font-semibold text-foreground tabular-nums">{value.toFixed(2)}</p>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-muted-foreground">
          Demo evaluation metrics for prototype demonstration only — not an actual medical validation
          result.
        </p>
      </div>
    </Card>
  );
}

export function ExplainabilitySection({ src, analysis }: { src: string; analysis: AnalysisResult }) {
  const [tab, setTab] = useState<"gradcam" | "shap" | "evidence">("gradcam");
  const tabs = [
    { id: "gradcam", label: "Grad-CAM" },
    { id: "shap", label: "SHAP" },
    { id: "evidence", label: "Lesion Evidence" },
  ] as const;

  return (
    <Card>
      <CardHeader
        title="Explainable AI"
        subtitle="AI Explanation for Clinical Review"
        icon={<Activity className="h-4 w-4" />}
        action={<DemoTag label="Demo AI Visualization" />}
      />
      <div className="p-5">
        <div className="mb-4 inline-flex rounded-lg border border-border bg-muted p-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                tab === t.id ? "bg-card text-foreground shadow-card" : "text-muted-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              {tab === "gradcam"
                ? "Model attention regions"
                : tab === "shap"
                  ? "Source image"
                  : "Detected lesion evidence"}
            </p>
            <FundusViewer
              src={src}
              lesions={analysis.lesionAnalysis.lesions}
              explainability={analysis.explainability}
              layers={{
                lesions: tab === "evidence",
                segmentation: false,
                gradcam: tab === "gradcam",
                labels: tab === "evidence",
              }}
              compact
              caption={tab === "gradcam" ? "Grad-CAM" : tab === "shap" ? "Original" : "Lesion evidence"}
            />
          </div>
          <div className="space-y-3">
            {tab === "shap" ? (
              analysis.explainability.shap.map((f) => (
                <div key={f.feature}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-foreground">{f.feature}</span>
                    <span className="font-medium text-muted-foreground">{f.level}</span>
                  </div>
                  <Meter
                    value={f.weight * 100}
                    tone={f.level === "High" ? "danger" : f.level === "Medium" ? "warning" : "info"}
                  />
                </div>
              ))
            ) : tab === "gradcam" ? (
              <div className="space-y-3 text-sm text-muted-foreground">
                <p>
                  The heatmap highlights retinal areas that contributed most to the grading decision.
                  Warmer regions indicate higher model attention.
                </p>
                <LesionLegend />
              </div>
            ) : (
              <div className="space-y-2 text-sm">
                {analysis.lesionAnalysis.lesions.length ? (
                  (Object.keys(analysis.lesionAnalysis.summary) as LesionType[])
                    .filter((t) => analysis.lesionAnalysis.summary[t].detected)
                    .map((t) => (
                      <div
                        key={t}
                        className="flex items-center justify-between rounded-lg border border-border px-3 py-2"
                      >
                        <span className="text-foreground">{LESION_META[t].label}</span>
                        <span className="text-xs font-semibold text-muted-foreground">
                          {analysis.lesionAnalysis.summary[t].count} regions ·{" "}
                          {Math.round(analysis.lesionAnalysis.summary[t].confidence * 100)}%
                        </span>
                      </div>
                    ))
                ) : (
                  <p className="text-muted-foreground">No lesion evidence detected in this image.</p>
                )}
              </div>
            )}
            <p className="border-t border-border pt-3 text-[11px] text-muted-foreground">
              AI explanations support interpretation and should not be considered standalone diagnostic
              evidence.
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
