import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList } from "lucide-react";
import { useApp } from "@/state/AppStore";
import { Badge, Card, CardHeader, EmptyState, PageHeader } from "@/components/ui/primitives";

export const Route = createFileRoute("/review/")({
  head: () => ({
    meta: [
      { title: "Clinical Review Queue — RetinaSentinella" },
      { name: "description", content: "Cases flagged by the AI safety layer awaiting clinician review." },
      { property: "og:title", content: "Clinical Review Queue — RetinaSentinella" },
      {
        property: "og:description",
        content: "Cases flagged by the AI safety layer awaiting clinician review.",
      },
    ],
  }),
  component: ReviewQueue,
});

function ReviewQueue() {
  const { screenings } = useApp();
  const queue = screenings.filter((s) => s.reviewStatus === "pending" || s.reviewStatus === "in_review");

  return (
    <div>
      <PageHeader
        title="Clinical Review Queue"
        subtitle="Human-in-the-loop verification for flagged screenings"
      />
      <Card>
        <CardHeader
          title={`${queue.length} case(s) awaiting review`}
          subtitle="Highest clinical priority first"
          icon={<ClipboardList className="h-4 w-4" />}
        />
        {queue.length === 0 ? (
          <div className="p-5">
            <EmptyState title="No cases awaiting review" hint="Flagged screenings will appear here." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-left text-xs text-muted-foreground">
                  <th className="px-5 py-2.5 font-medium">Case ID</th>
                  <th className="px-5 py-2.5 font-medium">Patient</th>
                  <th className="px-5 py-2.5 font-medium">AI Grade</th>
                  <th className="px-5 py-2.5 font-medium">Reason</th>
                  <th className="px-5 py-2.5 font-medium">Priority</th>
                  <th className="px-5 py-2.5 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {queue.map((s) => (
                  <tr key={s.id} className="hover:bg-muted/40">
                    <td className="px-5 py-3 font-medium text-foreground">{s.id}</td>
                    <td className="px-5 py-3">
                      {s.patient.name}
                      <span className="block text-[11px] text-muted-foreground">{s.createdAt}</span>
                    </td>
                    <td className="px-5 py-3">{s.analysis.classification.grade}</td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {s.analysis.consistency.status === "conflict"
                        ? "Model disagreement after re-check"
                        : "Referable retinopathy detected"}
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={s.priority === "High" ? "danger" : s.priority === "Medium" ? "warning" : "neutral"}>
                        {s.priority}
                      </Badge>
                    </td>
                    <td className="px-5 py-3">
                      <Link
                        to="/review/$caseId"
                        params={{ caseId: s.id }}
                        className="text-xs font-semibold text-accent hover:underline"
                      >
                        Open Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
