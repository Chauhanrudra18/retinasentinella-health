import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AlertTriangle, ArrowLeft, Stethoscope } from "lucide-react";
import { useApp } from "@/state/AppStore";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  PageHeader,
  inputClass,
} from "@/components/ui/primitives";
import {
  DRClassificationCard,
  ExplainabilitySection,
  FundusEvidence,
  LesionAnalysisCard,
} from "@/components/AnalysisSection";

export const Route = createFileRoute("/review/$caseId")({
  head: () => ({
    meta: [
      { title: "Clinical Review — RetinaSentinella" },
      { name: "description", content: "Clinician review of an AI-flagged diabetic retinopathy screening." },
      { property: "og:title", content: "Clinical Review — RetinaSentinella" },
      {
        property: "og:description",
        content: "Clinician review of an AI-flagged diabetic retinopathy screening.",
      },
    ],
  }),
  component: ReviewCase,
});

const DECISIONS = [
  "Agree with AI grading",
  "Modify grading",
  "Requires specialist referral",
  "Repeat screening required",
];

function ReviewCase() {
  const { caseId } = Route.useParams();
  const { getScreening, updateScreening } = useApp();
  const navigate = useNavigate();
  const screening = getScreening(caseId);

  const [decision, setDecision] = useState<string>(DECISIONS[0]!);
  const [assessment, setAssessment] = useState("");
  const [notes, setNotes] = useState("");
  const [followUp, setFollowUp] = useState(screening?.followUp ?? "Review in 6 months");

  if (!screening) {
    return (
      <div>
        <PageHeader title="Case not found" subtitle={caseId} />
        <EmptyState title="This case is not available on this workstation." />
      </div>
    );
  }

  const a = screening.analysis;

  function submit() {
    updateScreening(caseId, {
      reviewStatus: "completed",
      decision,
      assessment,
      notes,
      followUp,
    });
    navigate({ to: "/reports/$caseId", params: { caseId } });
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={`Clinical Review — ${screening.patient.name}`}
        subtitle={`Case ${screening.id} · ${screening.eye} eye · ${screening.createdAt}`}
        action={
          <Link to="/review" className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
            <ArrowLeft className="h-4 w-4" /> Review queue
          </Link>
        }
      />

      {a.consistency.status === "conflict" ? (
        <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            {a.consistency.message} Re-check attempts {a.consistency.recheckAttempts}/1 — mandatory human
            decision required.
          </span>
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2">
        <DRClassificationCard analysis={a} />
        <LesionAnalysisCard analysis={a} />
      </div>

      <FundusEvidence src={screening.imageUrl} analysis={a} />
      <ExplainabilitySection src={screening.imageUrl} analysis={a} />

      <Card>
        <CardHeader
          title="Clinician Decision"
          subtitle="Final grading is confirmed by the reviewing clinician"
          icon={<Stethoscope className="h-4 w-4" />}
          action={<Badge tone="warning">{screening.priority} priority</Badge>}
        />
        <div className="space-y-4 p-5">
          <Field label="Review Decision">
            <select className={inputClass} value={decision} onChange={(e) => setDecision(e.target.value)}>
              {DECISIONS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </Field>
          <Field label="Clinical Assessment">
            <textarea
              className={`${inputClass} min-h-24`}
              placeholder="Summarise retinal findings and reasoning"
              value={assessment}
              onChange={(e) => setAssessment(e.target.value)}
            />
          </Field>
          <Field label="Clinician Notes">
            <textarea
              className={`${inputClass} min-h-20`}
              placeholder="Additional notes for the patient record"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </Field>
          <Field label="Follow-up Recommendation">
            <select className={inputClass} value={followUp} onChange={(e) => setFollowUp(e.target.value)}>
              <option>Annual screening</option>
              <option>Review in 6 months</option>
              <option>Review in 3 months</option>
              <option>Urgent ophthalmology referral</option>
            </select>
          </Field>
        </div>
        <div className="flex flex-wrap justify-end gap-3 border-t border-border px-5 py-4">
          <Button variant="outline" onClick={() => updateScreening(caseId, { reviewStatus: "in_review" })}>
            Save as In Review
          </Button>
          <Button onClick={submit}>Submit Review & Open Report</Button>
        </div>
      </Card>
    </div>
  );
}
