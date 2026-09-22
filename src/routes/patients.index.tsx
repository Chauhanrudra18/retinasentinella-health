import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search } from "lucide-react";
import { useApp } from "@/state/AppStore";
import { Badge, Card, PageHeader, inputClass } from "@/components/ui/primitives";

export const Route = createFileRoute("/patients/")({
  head: () => ({
    meta: [
      { title: "Patients — RetinaSentinella" },
      { name: "description", content: "Search screened patients by ID or name and open their profile." },
      { property: "og:title", content: "Patients — RetinaSentinella" },
      { property: "og:description", content: "Search screened patients by ID or name and open their profile." },
    ],
  }),
  component: PatientsPage,
});

function PatientsPage() {
  const { patients } = useApp();
  const [q, setQ] = useState("");
  const rows = patients.filter(
    (p) =>
      p.info.name.toLowerCase().includes(q.toLowerCase()) ||
      p.info.patientId.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <div>
      <PageHeader title="Patients" subtitle="Patient records held on this screening workstation" />
      <Card>
        <div className="border-b border-border p-4">
          <div className="relative max-w-sm">
            <Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
            <input
              className={`${inputClass} pl-9`}
              placeholder="Search by patient ID or name"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left text-xs text-muted-foreground">
                <th className="px-5 py-2.5 font-medium">Patient ID</th>
                <th className="px-5 py-2.5 font-medium">Name</th>
                <th className="px-5 py-2.5 font-medium">Age</th>
                <th className="px-5 py-2.5 font-medium">Latest DR Grade</th>
                <th className="px-5 py-2.5 font-medium">Last Screening</th>
                <th className="px-5 py-2.5 font-medium">Follow-up Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((p) => {
                const latest = p.screenings[0]!;
                return (
                  <tr key={p.info.patientId} className="cursor-pointer hover:bg-muted/40">
                    <td className="px-5 py-3 font-medium">
                      <Link
                        to="/patients/$patientId"
                        params={{ patientId: p.info.patientId }}
                        className="text-accent hover:underline"
                      >
                        {p.info.patientId}
                      </Link>
                    </td>
                    <td className="px-5 py-3">{p.info.name}</td>
                    <td className="px-5 py-3 text-muted-foreground">{p.info.age}</td>
                    <td className="px-5 py-3">
                      <Badge tone="info">{latest.analysis.classification.grade}</Badge>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">{latest.createdAt}</td>
                    <td className="px-5 py-3 text-muted-foreground">{latest.followUp}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
