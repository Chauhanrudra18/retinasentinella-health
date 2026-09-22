import { createFileRoute } from "@tanstack/react-router";
import { useApp } from "@/state/AppStore";
import { EmptyState, PageHeader } from "@/components/ui/primitives";
import { ScreeningReport } from "@/components/ScreeningReport";

export const Route = createFileRoute("/reports/$caseId")({
  head: () => ({
    meta: [
      { title: "Screening Report — RetinaSentinella" },
      { name: "description", content: "Full AI-assisted diabetic retinopathy screening report." },
      { property: "og:title", content: "Screening Report — RetinaSentinella" },
      { property: "og:description", content: "Full AI-assisted diabetic retinopathy screening report." },
    ],
  }),
  component: ReportPage,
});

function ReportPage() {
  const { caseId } = Route.useParams();
  const { getScreening } = useApp();
  const screening = getScreening(caseId);

  if (!screening) {
    return (
      <div>
        <PageHeader title="Report not found" subtitle={caseId} />
        <EmptyState title="This report is not available on this workstation." />
      </div>
    );
  }

  return <ScreeningReport screening={screening} />;
}
