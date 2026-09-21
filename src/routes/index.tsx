import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, CalendarClock, ClipboardCheck, ScanEye, TrendingUp } from "lucide-react";
import { useApp } from "@/state/AppStore";
import { Badge, Button, Card, CardHeader, PageHeader } from "@/components/ui/primitives";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Screening Dashboard — RetinaSentinella" },
      {
        name: "description",
        content: "AI-assisted diabetic retinopathy screening dashboard with recent cases and review status.",
      },
      { property: "og:title", content: "Screening Dashboard — RetinaSentinella" },
      {
        property: "og:description",
        content: "AI-assisted diabetic retinopathy screening dashboard with recent cases and review status.",
      },
    ],
  }),
  component: Dashboard,
});

const gradeTone = (g: string) => (g === "R0" ? "success" : g === "R1" ? "info" : g === "R2" ? "warning" : "danger");

function Dashboard() {
  const { screenings } = useApp();
  const today = screenings.filter((s) => s.createdAt.includes("21 Sep 2026")).length;
  const reviewRequired = screenings.filter((s) => s.reviewStatus === "pending").length;
  const followUps = screenings.filter((s) => s.followUp !== "Annual screening").length;

  const stats = [
    { label: "Total Screenings", value: screenings.length, icon: ScanEye, tone: "text-info" },
    { label: "Screenings Today", value: today, icon: TrendingUp, tone: "text-accent" },
    { label: "Review Required", value: reviewRequired, icon: AlertTriangle, tone: "text-destructive" },
    { label: "Follow-ups Pending", value: followUps, icon: CalendarClock, tone: "text-warning-foreground" },
  ];

  return (
    <div>
      <PageHeader
        title="Screening Dashboard"
        subtitle="AI-assisted diabetic retinopathy screening"
        action={
          <Link to="/new-screening">
            <Button>
              <ScanEye className="h-4 w-4" /> Start New Screening
            </Button>
          </Link>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <Card key={label} className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">{label}</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight text-foreground tabular-nums">
                  {value}
                </p>
              </div>
              <Icon className={`h-5 w-5 ${tone}`} />
            </div>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader
          title="Recent Screenings"
          subtitle="Latest AI-assisted screening results"
          icon={<ClipboardCheck className="h-4 w-4" />}
          action={
            <Link to="/history" className="text-xs font-medium text-accent hover:underline">
              View all
            </Link>
          }
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[840px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left text-xs text-muted-foreground">
                <th className="px-5 py-2.5 font-medium">Patient ID</th>
                <th className="px-5 py-2.5 font-medium">Patient</th>
                <th className="px-5 py-2.5 font-medium">Date</th>
                <th className="px-5 py-2.5 font-medium">DR Grade</th>
                <th className="px-5 py-2.5 font-medium">Image Quality</th>
                <th className="px-5 py-2.5 font-medium">Review Status</th>
                <th className="px-5 py-2.5 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {screenings.slice(0, 6).map((s) => (
                <tr key={s.id} className="hover:bg-muted/40">
                  <td className="px-5 py-3 font-medium text-foreground">{s.patient.patientId}</td>
                  <td className="px-5 py-3 text-foreground">{s.patient.name}</td>
                  <td className="px-5 py-3 text-muted-foreground">{s.createdAt}</td>
                  <td className="px-5 py-3">
                    <Badge tone={gradeTone(s.analysis.classification.grade) as never}>
                      {s.analysis.classification.grade} – {s.analysis.classification.label.split(" ")[0]}
                    </Badge>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{s.analysis.quality.status}</td>
                  <td className="px-5 py-3">
                    {s.reviewStatus === "pending" ? (
                      <Badge tone="danger">Review Required</Badge>
                    ) : s.reviewStatus === "completed" ? (
                      <Badge tone="success">Reviewed</Badge>
                    ) : (
                      <Badge tone="neutral">Not Required</Badge>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <Link
                      to={s.reviewStatus === "pending" ? "/review/$caseId" : "/reports/$caseId"}
                      params={{ caseId: s.id }}
                      className="text-xs font-semibold text-accent hover:underline"
                    >
                      {s.reviewStatus === "pending" ? "Open Review" : "View Report"}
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
