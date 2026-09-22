export type LesionType = "microaneurysm" | "hemorrhage" | "exudate" | "cotton_wool";

export interface Lesion {
  id: string;
  type: LesionType;
  confidence: number;
  /** normalised 0-100 coordinates relative to the fundus image box */
  cx: number;
  cy: number;
  r: number;
}

export interface QualityResult {
  status: "GOOD" | "ACCEPTABLE" | "INSUFFICIENT";
  suitable: boolean;
  score: number;
  sharpness: number;
  brightness: number;
  fieldDefinition: number;
  artifacts: "Low" | "Moderate" | "High";
  reason?: string | undefined;
}

export type DRGrade = "R0" | "R1" | "R2" | "R3";

export interface ClassificationResult {
  grade: DRGrade;
  label: string;
  confidence: number;
  model: string;
}

export interface LesionAnalysisResult {
  lesions: Lesion[];
  summary: Record<LesionType, { detected: boolean; confidence: number; count: number }>;
}

export interface SegmentationResult {
  available: boolean;
  dice: number;
  iou: number;
  precision: number;
  recall: number;
}

export interface ExplainabilityResult {
  gradcam: { cx: number; cy: number; r: number; intensity: number }[];
  shap: { feature: string; weight: number; level: "High" | "Medium" | "Low" }[];
}

export interface ConsistencyResult {
  status: "consistent" | "conflict";
  model1: string;
  model2: string;
  message: string;
  recheckAttempts: number;
  recheckResolved?: boolean | undefined;
}

export interface AnalysisResult {
  quality: QualityResult;
  classification: ClassificationResult;
  lesionAnalysis: LesionAnalysisResult;
  segmentation: SegmentationResult;
  explainability: ExplainabilityResult;
  consistency: ConsistencyResult;
}

export interface PatientInfo {
  patientId: string;
  name: string;
  age: string;
  gender: string;
  diabetesDuration: string;
  contact: string;
  previousScreening: string;
}

export type ReviewStatus = "not_required" | "pending" | "in_review" | "completed";

export interface Screening {
  id: string;
  patient: PatientInfo;
  eye: "Right" | "Left";
  imageUrl: string;
  imageName: string;
  imageSize: string;
  resolution: string;
  createdAt: string;
  analysis: AnalysisResult;
  reviewStatus: ReviewStatus;
  priority: "High" | "Medium" | "Low";
  decision?: string | undefined;
  assessment?: string | undefined;
  notes?: string | undefined;
  followUp: string;
  synced: boolean;
}

export const LESION_META: Record<LesionType, { label: string; color: string }> = {
  microaneurysm: { label: "Microaneurysm", color: "#ef4444" },
  hemorrhage: { label: "Hemorrhage", color: "#b91c1c" },
  exudate: { label: "Exudate", color: "#f59e0b" },
  cotton_wool: { label: "Cotton Wool Spot", color: "#fef3c7" },
};

export const GRADE_LABEL: Record<DRGrade, string> = {
  R0: "No Diabetic Retinopathy",
  R1: "Mild Diabetic Retinopathy",
  R2: "Moderate Diabetic Retinopathy",
  R3: "Severe / Proliferative Diabetic Retinopathy",
};
