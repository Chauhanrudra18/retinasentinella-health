import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type {
  AnalysisResult,
  DRGrade,
  PatientInfo,
  ReviewStatus,
  Screening,
} from "@/lib/types";
import { GRADE_LABEL } from "@/lib/types";
import { buildLesions, summariseLesions } from "@/services/demoInference";
import fundus1 from "@/assets/fundus-1.jpg";
import fundus2 from "@/assets/fundus-2.jpg";
import fundus3 from "@/assets/fundus-3.jpg";
import fundus4 from "@/assets/fundus-4.jpg";

export const DEMO_FUNDUS = [fundus1, fundus2, fundus3, fundus4];

function demoScreening(opts: {
  id: string;
  patient: PatientInfo;
  eye: "Right" | "Left";
  image: string;
  imageName: string;
  createdAt: string;
  grade: DRGrade;
  confidence: number;
  seed: number;
  conflict?: boolean;
  reviewStatus: ReviewStatus;
  priority: "High" | "Medium" | "Low";
  followUp: string;
  recheck?: number;
  synced?: boolean;
}): Screening {
  const lesions = buildLesions(opts.seed, opts.conflict ? "R2" : opts.grade);
  const summary = summariseLesions(lesions);
  const analysis: AnalysisResult = {
    quality: {
      status: "GOOD",
      suitable: true,
      score: 91,
      sharpness: 91,
      brightness: 88,
      fieldDefinition: 94,
      artifacts: "Low",
    },
    classification: {
      grade: opts.grade,
      label: GRADE_LABEL[opts.grade],
      confidence: opts.confidence,
      model: "RetinaSentinella DR Classifier v2.4",
    },
    lesionAnalysis: { lesions, summary },
    segmentation: { available: true, dice: 0.86, iou: 0.78, precision: 0.89, recall: 0.84 },
    explainability: {
      gradcam: lesions.slice(0, 5).map((l) => ({ cx: l.cx, cy: l.cy, r: 14, intensity: 0.75 })),
      shap: [
        { feature: "Retinal Lesion Evidence", weight: 0.86, level: "High" },
        { feature: "Hemorrhage Evidence", weight: 0.78, level: "High" },
        { feature: "Vascular Abnormality", weight: 0.54, level: "Medium" },
        { feature: "Image Quality", weight: 0.18, level: "Low" },
      ],
    },
    consistency: {
      status: opts.conflict ? "conflict" : "consistent",
      model1: `${opts.grade} – ${GRADE_LABEL[opts.grade]}`,
      model2: `${lesions.length} lesions detected`,
      message: opts.conflict
        ? "Classification and lesion evidence do not agree. Re-check required."
        : "Classification and lesion evidence are compatible.",
      recheckAttempts: opts.recheck ?? 0,
      recheckResolved: opts.conflict ? false : undefined,
    },
  };
  return {
    id: opts.id,
    patient: opts.patient,
    eye: opts.eye,
    imageUrl: opts.image,
    imageName: opts.imageName,
    imageSize: "2.4 MB",
    resolution: "1024 × 1024",
    createdAt: opts.createdAt,
    analysis,
    reviewStatus: opts.reviewStatus,
    priority: opts.priority,
    followUp: opts.followUp,
    synced: opts.synced ?? true,
  };
}

const p = (
  patientId: string,
  name: string,
  age: string,
  gender: string,
  duration: string,
  contact: string,
  previous: string,
): PatientInfo => ({
  patientId,
  name,
  age,
  gender,
  diabetesDuration: duration,
  contact,
  previousScreening: previous,
});

const demoPatient = p("RS-1024", "Demo Patient", "54", "Female", "9 years", "+91 98200 11234", "12 Jun 2026");
const aroraPatient = p("RS-1025", "Rahul Arora", "61", "Male", "14 years", "+91 99300 55120", "02 Mar 2026");
const iyerPatient = p("RS-1026", "Meera Iyer", "47", "Female", "6 years", "+91 98110 78233", "18 Apr 2026");
const khanPatient = p("RS-1027", "Imran Khan", "38", "Male", "3 years", "+91 97400 32911", "—");

const SEED_SCREENINGS: Screening[] = [
  demoScreening({
    id: "RS-1024-03",
    patient: demoPatient,
    eye: "Right",
    image: fundus2,
    imageName: "demo-patient-od-sep.jpg",
    createdAt: "21 Sep 2026",
    grade: "R2",
    confidence: 0.92,
    seed: 412,
    reviewStatus: "pending",
    priority: "High",
    followUp: "Review in 6 months",
  }),
  demoScreening({
    id: "RS-1024-02",
    patient: demoPatient,
    eye: "Right",
    image: fundus1,
    imageName: "demo-patient-od-jun.jpg",
    createdAt: "12 Jun 2026",
    grade: "R2",
    confidence: 0.89,
    seed: 77,
    reviewStatus: "completed",
    priority: "Medium",
    followUp: "Review in 6 months",
  }),
  demoScreening({
    id: "RS-1024-01",
    patient: demoPatient,
    eye: "Right",
    image: fundus1,
    imageName: "demo-patient-od-feb.jpg",
    createdAt: "08 Feb 2026",
    grade: "R1",
    confidence: 0.86,
    seed: 21,
    reviewStatus: "completed",
    priority: "Low",
    followUp: "Annual screening",
  }),
  demoScreening({
    id: "RS-1025-01",
    patient: aroraPatient,
    eye: "Left",
    image: fundus3,
    imageName: "arora-os.jpg",
    createdAt: "20 Sep 2026",
    grade: "R3",
    confidence: 0.94,
    seed: 908,
    reviewStatus: "pending",
    priority: "High",
    followUp: "Urgent ophthalmology referral",
    synced: false,
  }),
  demoScreening({
    id: "RS-1026-01",
    patient: iyerPatient,
    eye: "Right",
    image: fundus1,
    imageName: "iyer-od.jpg",
    createdAt: "19 Sep 2026",
    grade: "R1",
    confidence: 0.85,
    seed: 305,
    reviewStatus: "not_required",
    priority: "Low",
    followUp: "Annual screening",
  }),
  demoScreening({
    id: "RS-1027-01",
    patient: khanPatient,
    eye: "Right",
    image: fundus4,
    imageName: "khan-od.jpg",
    createdAt: "18 Sep 2026",
    grade: "R0",
    confidence: 0.81,
    seed: 654,
    conflict: true,
    recheck: 1,
    reviewStatus: "pending",
    priority: "High",
    followUp: "Awaiting clinical review",
    synced: false,
  }),
];

interface SyncState {
  localRecords: number;
  pendingSync: number;
  lastSync: string;
}

interface AppState {
  screenings: Screening[];
  addScreening: (s: Screening) => void;
  updateScreening: (id: string, patch: Partial<Screening>) => void;
  getScreening: (id: string) => Screening | undefined;
  patients: { info: PatientInfo; screenings: Screening[] }[];
  offline: boolean;
  setOffline: (v: boolean) => void;
  sync: SyncState;
  syncNow: () => Promise<void>;
  syncing: boolean;
  settings: { modelVersion: string; threshold: number; recheckPolicy: string };
  updateSettings: (patch: Partial<AppState["settings"]>) => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [screenings, setScreenings] = useState<Screening[]>(SEED_SCREENINGS);
  const [offline, setOffline] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [sync, setSync] = useState<SyncState>({
    localRecords: 124,
    pendingSync: 3,
    lastSync: "Today 10:42 AM",
  });
  const [settings, setSettings] = useState({
    modelVersion: "RetinaSentinella v2.4",
    threshold: 0.75,
    recheckPolicy: "Single controlled re-check",
  });

  const addScreening = useCallback((s: Screening) => {
    setScreenings((prev) => [s, ...prev.filter((x) => x.id !== s.id)]);
    setSync((prev) => ({
      ...prev,
      localRecords: prev.localRecords + 1,
      pendingSync: prev.pendingSync + 1,
    }));
  }, []);

  const updateScreening = useCallback((id: string, patch: Partial<Screening>) => {
    setScreenings((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }, []);

  const getScreening = useCallback(
    (id: string) => screenings.find((s) => s.id === id),
    [screenings],
  );

  const patients = useMemo(() => {
    const map = new Map<string, { info: PatientInfo; screenings: Screening[] }>();
    screenings.forEach((s) => {
      const entry = map.get(s.patient.patientId);
      if (entry) entry.screenings.push(s);
      else map.set(s.patient.patientId, { info: s.patient, screenings: [s] });
    });
    return [...map.values()];
  }, [screenings]);

  const syncNow = useCallback(async () => {
    setSyncing(true);
    await new Promise((r) => setTimeout(r, 1800));
    setScreenings((prev) => prev.map((s) => ({ ...s, synced: true })));
    setSync((prev) => ({ ...prev, pendingSync: 0, lastSync: "Just now" }));
    setSyncing(false);
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<AppState["settings"]>) => setSettings((prev) => ({ ...prev, ...patch })),
    [],
  );

  const value: AppState = {
    screenings,
    addScreening,
    updateScreening,
    getScreening,
    patients,
    offline,
    setOffline,
    sync,
    syncNow,
    syncing,
    settings,
    updateSettings,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useApp must be used inside AppStoreProvider");
  return ctx;
}
