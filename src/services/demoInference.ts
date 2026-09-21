/**
 * Demo inference adapter.
 *
 * Every function here mirrors the shape of a future backend endpoint so the UI
 * never has to change when a real model is connected:
 *
 *   runQualityAssessment -> POST /quality-check
 *   runDRClassification  -> POST /classify
 *   runLesionAnalysis    -> POST /segment
 *   runExplainability    -> POST /explain
 *   runConsistencyCheck  -> POST /consistency
 *
 * Results below are DETERMINISTIC DEMO VALUES derived from the image
 * fingerprint. They are not medically validated.
 */
import type {
  AnalysisResult,
  ClassificationResult,
  ConsistencyResult,
  DRGrade,
  ExplainabilityResult,
  Lesion,
  LesionAnalysisResult,
  LesionType,
  QualityResult,
  SegmentationResult,
} from "@/lib/types";
import { GRADE_LABEL } from "@/lib/types";

export interface ImageRef {
  name: string;
  size: number;
  url: string;
}

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const rng = (seed: number) => {
  let t = seed + 0x6d2b79f5;
  return () => {
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
const pct = (r: () => number, min: number, max: number) => Math.round(min + r() * (max - min));

export const seedOf = (image: ImageRef) => hash(`${image.name}:${image.size}`);

export async function runQualityAssessment(image: ImageRef): Promise<QualityResult> {
  await delay(1600);
  const r = rng(seedOf(image));
  const poor = r() < 0.18;
  const sharpness = poor ? pct(r, 34, 52) : pct(r, 86, 96);
  const brightness = poor ? pct(r, 40, 60) : pct(r, 82, 95);
  const fieldDefinition = poor ? pct(r, 45, 62) : pct(r, 88, 97);
  const score = Math.round((sharpness + brightness + fieldDefinition) / 3);
  return {
    status: poor ? "INSUFFICIENT" : score > 88 ? "GOOD" : "ACCEPTABLE",
    suitable: !poor,
    score,
    sharpness,
    brightness,
    fieldDefinition,
    artifacts: poor ? "High" : "Low",
    reason: poor
      ? "Poor clarity / incomplete retinal field / excessive artifacts"
      : undefined,
  };
}

export async function runDRClassification(image: ImageRef): Promise<ClassificationResult> {
  await delay(900);
  const r = rng(seedOf(image) + 7);
  const roll = r();
  const grade: DRGrade = roll < 0.12 ? "R0" : roll < 0.38 ? "R1" : roll < 0.82 ? "R2" : "R3";
  return {
    grade,
    label: GRADE_LABEL[grade],
    confidence: (grade === "R2" ? pct(r, 88, 95) : pct(r, 79, 93)) / 100,
    model: "RetinaSentinella DR Classifier v2.4",
  };
}

const LESION_BUDGET: Record<DRGrade, Partial<Record<LesionType, number>>> = {
  R0: {},
  R1: { microaneurysm: 5 },
  R2: { microaneurysm: 8, hemorrhage: 4, exudate: 3 },
  R3: { microaneurysm: 11, hemorrhage: 7, exudate: 6, cotton_wool: 3 },
};

export function buildLesions(seed: number, grade: DRGrade): Lesion[] {
  const r = rng(seed + 31);
  const out: Lesion[] = [];
  const budget = LESION_BUDGET[grade];
  (Object.keys(budget) as LesionType[]).forEach((type) => {
    const n = budget[type] ?? 0;
    for (let i = 0; i < n; i++) {
      // keep markers inside the circular retinal field
      const angle = r() * Math.PI * 2;
      const radius = 8 + r() * 33;
      const size =
        type === "microaneurysm" ? 1.1 + r() * 0.6 : type === "hemorrhage" ? 2.4 + r() * 1.8 : 2 + r() * 1.6;
      out.push({
        id: `${type}-${i}-${seed}`,
        type,
        confidence: 0.74 + r() * 0.2,
        cx: 50 + Math.cos(angle) * radius,
        cy: 50 + Math.sin(angle) * radius,
        r: size,
      });
    }
  });
  return out;
}

export async function runLesionAnalysis(
  image: ImageRef,
  grade: DRGrade,
): Promise<LesionAnalysisResult> {
  await delay(900);
  const lesions = buildLesions(seedOf(image), grade);
  return { lesions, summary: summariseLesions(lesions) };
}

export function summariseLesions(lesions: Lesion[]): LesionAnalysisResult["summary"] {
  const types: LesionType[] = ["microaneurysm", "hemorrhage", "exudate", "cotton_wool"];
  const summary = {} as LesionAnalysisResult["summary"];
  types.forEach((t) => {
    const items = lesions.filter((l) => l.type === t);
    summary[t] = {
      detected: items.length > 0,
      count: items.length,
      confidence: items.length
        ? Math.round((items.reduce((a, b) => a + b.confidence, 0) / items.length) * 100) / 100
        : 0,
    };
  });
  return summary;
}

export async function runSegmentation(image: ImageRef): Promise<SegmentationResult> {
  await delay(800);
  const r = rng(seedOf(image) + 91);
  return {
    available: true,
    dice: Math.round((0.8 + r() * 0.1) * 100) / 100,
    iou: Math.round((0.72 + r() * 0.1) * 100) / 100,
    precision: Math.round((0.84 + r() * 0.09) * 100) / 100,
    recall: Math.round((0.79 + r() * 0.1) * 100) / 100,
  };
}

export async function runExplainability(
  image: ImageRef,
  lesions: Lesion[],
): Promise<ExplainabilityResult> {
  await delay(800);
  const r = rng(seedOf(image) + 55);
  const anchors = lesions.length
    ? lesions.slice(0, 5).map((l) => ({ cx: l.cx, cy: l.cy, r: 12 + r() * 10, intensity: 0.5 + r() * 0.5 }))
    : [{ cx: 50, cy: 50, r: 18, intensity: 0.35 }];
  const high = lesions.length > 4;
  return {
    gradcam: anchors,
    shap: [
      { feature: "Retinal Lesion Evidence", weight: high ? 0.86 : 0.3, level: high ? "High" : "Low" },
      { feature: "Hemorrhage Evidence", weight: high ? 0.78 : 0.22, level: high ? "High" : "Low" },
      { feature: "Vascular Abnormality", weight: 0.54, level: "Medium" },
      { feature: "Image Quality", weight: 0.18, level: "Low" },
    ],
  };
}

export function runConsistencyCheck(
  classification: ClassificationResult,
  lesionAnalysis: LesionAnalysisResult,
  forceConflict = false,
): ConsistencyResult {
  const lesionCount = lesionAnalysis.lesions.length;
  const model1 = `${classification.grade} – ${classification.label}`;
  const model2 = lesionCount ? `${lesionCount} lesions detected` : "No lesion evidence";
  const mismatch =
    forceConflict ||
    (classification.grade === "R0" && lesionCount > 0) ||
    (classification.grade === "R3" && lesionCount === 0);
  return {
    status: mismatch ? "conflict" : "consistent",
    model1,
    model2,
    message: mismatch
      ? "Classification and lesion evidence do not agree. Re-check required."
      : "Classification and lesion evidence are compatible.",
    recheckAttempts: 0,
  };
}

/** Single controlled re-check attempt. */
export async function runRecheck(image: ImageRef): Promise<{ resolved: boolean }> {
  await delay(1800);
  const r = rng(seedOf(image) + 404);
  return { resolved: r() > 0.5 };
}

/** Full pipeline helper (quality must already have passed). */
export async function runScreening(image: ImageRef, quality: QualityResult): Promise<AnalysisResult> {
  const classification = await runDRClassification(image);
  const lesionAnalysis = await runLesionAnalysis(image, classification.grade);
  const segmentation = await runSegmentation(image);
  const explainability = await runExplainability(image, lesionAnalysis.lesions);
  const consistency = runConsistencyCheck(classification, lesionAnalysis);
  return { quality, classification, lesionAnalysis, segmentation, explainability, consistency };
}
