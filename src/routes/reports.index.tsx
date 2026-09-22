import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { useApp } from "@/state/AppStore";
import { Badge, Card, CardHeader, EmptyState, PageHeader } from "@/components/ui/primitives";

export const Route = createFileRoute("/reports/")({
  head: () => ({
    meta: [
      { title: "Reports — RetinaSentinella" },
      { name: "description", content: "Generated screening reports ready to view, print or share." },
      { property: "og:title", content: "Reports — RetinaSentinella" },
      { property: "og:description", content: "Generated screening reports ready to view, print or share." },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const { screenings } = useApp();

  return (
    <div>
      <PageHeader title="Reports" subtitle="Screening reports generated on this workstation" />
      <Card>
        <CardHeader
          title={`${screenings.length} report(s)`}
          subtitle="Each report includes AI evidence and clinician decision"
          icon={<FileText className="h-4 w-4" />}
        />
        {screenings.length === 0 ? (
          <div className="p-5">
            <EmptyState title="No reports yet" hint="Complete a screening to generate a report." />
          </div>
        ) : (
          <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
            {screenings.map((s) => (
              <Link
                key={s.id}
                to="/reports/$caseId"
                params={{ caseId: s.id }}
                className="flex gap-3 rounded-xl border border-border p-3 transition hover:bg-muted/50"
              >
                <img src={s.imageUrl} alt={s.imageName} className="h-16 w-16 rounded-lg object-cover" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{s.patient.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {s.id} · {s.createdAt} · {s.eye} eye
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <Badge tone="info">{s.analysis.classification.grade}</Badge>
                    {s.reviewStatus === "completed" ? (
                      <Badge tone="success">Reviewed</Badge>
                    ) : s.reviewStatus === "pending" ? (
                      <Badge tone="danger">Review pending</Badge>
                    ) : null}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
