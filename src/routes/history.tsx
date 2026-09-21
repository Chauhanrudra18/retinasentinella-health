import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search } from "lucide-react";
import { useApp } from "@/state/AppStore";
import { Badge, Card, PageHeader, inputClass } from "@/components/ui/primitives";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Screening History — RetinaSentinella" },
      { name: "description", content: "Full history of AI-assisted diabetic retinopathy screenings." },
      { property: "og:title", content: "Screening History — RetinaSentinella" },
      { property: "og:description", content: "Full history of AI-assisted diabetic retinopathy screenings." },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const { screenings } = useApp();
  const [q, setQ] = useState("");
  const rows = screenings.filter(
    (s) =>
      s.patient.name.toLowerCase().includes(q.toLowerCase()) ||
      s.patient.patientId.toLowerCase().includes(q.toLowerCase()) ||
      s.id.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div>
      <PageHeader title="Screening History" subtitle="All screenings recorded on this workstation" />
      <Card>
        <div className="border-b border-border p-4">
          <div className="relative max-w-sm">
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
            <input
              className={`${inputClass} pl-9`}
              placeholder="Search case ID, patient ID or name"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left text-xs text-muted-foreground">
                <th className="px-5 py-2.5 font-medium">Case ID</th>
                <th className="px-5 py-2.5 font-medium">Patient</th>
                <th className="px-5 py-2.5 font-medium">Date</th>
                <th className="px-5 py-2.5 font-medium">Eye</th>
                <th className="px-5 py-2.5 font-medium">DR Grade</th>
                <th className="px-5 py-2.5 font-medium">Consistency</th>
                <th className="px-5 py-2.5 font-medium">Sync</th>
                <th className="px-5 py-2.5 font-medium">Report</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((s) => (
                <tr key={s.id} className="hover:bg-muted/40">
                  <td className="px-5 py-3 font-medium text-foreground">{s.id}</td>
                  <td className="px-5 py-3">{s.patient.name}</td>
                  <td className="px-5 py-3 text-muted-foreground">{s.createdAt}</td>
                  <td className="px-5 py-3 text-muted-foreground">{s.eye}</td>
                  <td className="px-5 py-3">{s.analysis.classification.grade}</td>
                  <td className="px-5 py-3">
                    {s.analysis.consistency.status === "consistent" ? (
                      <Badge tone="success">Consistent</Badge>
                    ) : (
                      <Badge tone="danger">Conflict</Badge>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    {s.synced ? (
                      <Badge tone="neutral">Synced</Badge>
                    ) : (
                      <Badge tone="warning">Pending</Badge>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <Link
                      to="/reports/$caseId"
                      params={{ caseId: s.id }}
                      className="text-xs font-semibold text-accent hover:underline"
                    >
                      View Report
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
