import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, LineChart, UserRound } from "lucide-react";
import { useApp } from "@/state/AppStore";
import { Badge, Card, CardHeader, EmptyState, PageHeader } from "@/components/ui/primitives";
import { FundusViewer } from "@/components/FundusViewer";

export const Route = createFileRoute("/patients/$patientId")({
  head: () => ({
    meta: [
      { title: "Patient Profile — RetinaSentinella" },
      { name: "description", content: "Patient screening history, grade progression and image comparison." },
      { property: "og:title", content: "Patient Profile — RetinaSentinella" },
      {
        property: "og:description",
        content: "Patient screening history, grade progression and image comparison.",
      },
    ],
  }),
  component: PatientProfile,
});

const gradeTone = (g: string) =>
  g === "R0" ? "success" : g === "R1" ? "info" : g === "R2" ? "warning" : "danger";

function PatientProfile() {
  const { patientId } = Route.useParams();
  const { patients } = useApp();
  const record = patients.find((p) => p.info.patientId === patientId);

  if (!record) {
    return (
      <div>
        <PageHeader title="Patient not found" subtitle={`No record for ${patientId}`} />
        <EmptyState title="This patient has no screenings on this workstation." />
      </div>
    );
  }

  const list = record.screenings;
  const latest = list[0]!;
  const previous = list[1];

  return (
    <div>
      <PageHeader
        title={record.info.name}
        subtitle={`${record.info.patientId} · ${record.info.age} yrs · ${record.info.gender} · Diabetes ${record.info.diabetesDuration || "—"}`}
        action={
          <Link to="/patients" className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
            <ArrowLeft className="h-4 w-4" /> All patients
          </Link>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card>
          <CardHeader title="Patient Information" icon={<UserRound className="h-4 w-4" />} />
          <dl className="divide-y divide-border px-5 text-xs">
            {[
              ["Patient ID", record.info.patientId],
              ["Age / Gender", `${record.info.age} · ${record.info.gender}`],
              ["Diabetes Duration", record.info.diabetesDuration || "—"],
              ["Contact", record.info.contact || "—"],
              ["Previous Screening", record.info.previousScreening || "—"],
              ["Total Screenings", String(list.length)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right font-medium text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader
              title="Screening Timeline"
              subtitle="Grade progression across visits"
              icon={<LineChart className="h-4 w-4" />}
            />
            <div className="divide-y divide-border">
              {list.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {s.createdAt} · {s.eye} eye
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Case {s.id} · {s.followUp}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={gradeTone(s.analysis.classification.grade) as never}>
                      {s.analysis.classification.grade}
                    </Badge>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {Math.round(s.analysis.classification.confidence * 100)}%
                    </span>
                    <Link
                      to="/reports/$caseId"
                      params={{ caseId: s.id }}
                      className="text-xs font-semibold text-accent hover:underline"
                    >
                      Report
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {previous ? (
            <Card>
              <CardHeader
                title="Image Comparison"
                subtitle={`${previous.createdAt} versus ${latest.createdAt}`}
              />
              <div className="grid gap-4 p-5 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs text-muted-foreground">
                    Previous · Grade {previous.analysis.classification.grade}
                  </p>
                  <FundusViewer
                    src={previous.imageUrl}
                    lesions={previous.analysis.lesionAnalysis.lesions}
                    layers={{ lesions: true, segmentation: false, gradcam: false, labels: false }}
                    compact
                    caption={previous.createdAt}
                  />
                </div>
                <div>
                  <p className="mb-2 text-xs text-muted-foreground">
                    Latest · Grade {latest.analysis.classification.grade}
                  </p>
                  <FundusViewer
                    src={latest.imageUrl}
                    lesions={latest.analysis.lesionAnalysis.lesions}
                    layers={{ lesions: true, segmentation: false, gradcam: false, labels: false }}
                    compact
                    caption={latest.createdAt}
                  />
                </div>
                <p className="text-[11px] text-muted-foreground sm:col-span-2">
                  Lesion count changed from {previous.analysis.lesionAnalysis.lesions.length} to{" "}
                  {latest.analysis.lesionAnalysis.lesions.length} between visits. Demo comparison only.
                </p>
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
