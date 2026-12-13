export type MechanismType = "MEDIACION" | "ARBITRAJE" | "JUSTICIA_ORDINARIA";
export type ViabilityStatus = "VIABLE" | "VIABLE_CON_OBSERVACIONES" | "NO_TRANSIGIBLE";
export type ClauseValidity = "VALIDA" | "PATOLOGICA" | "NO_PROPORCIONADA";
export type MediationEligibilityStatus = "MEDIABLE" | "NO_MEDIABLE";
export type ArbitrationEligibilityStatus =
  | "PROCEDE_ARBITRAJE"
  | "NO_PROCEDE_ARBITRAJE"
  | "NO_ARBITRABLE";
export type PersonType = "NATURAL" | "JURIDICA";
export type ClaimType = "DETERMINADA" | "INDETERMINADA";
export type ArbitratorCount = 1 | 3;

export interface ChecklistDocument {
  id: string;
  label: string;
  description: string;
  required: boolean;
  checked: boolean;
  category: "identidad" | "legal" | "probatorio" | "financiero";
}

export interface MediationEvaluation {
  status: MediationEligibilityStatus;
  badgeLabel: string;
  transigibleAnalysis: string;
  noClauseRequiredNote: string;
  proceduralEffects: string;
  legalBasis: string[];
}

export interface ArbitrationEvaluation {
  status: ArbitrationEligibilityStatus;
  badgeLabel: string;
  isMatterArbitrable: boolean;
  matterArbitrabilityAnalysis: string;
  hasValidAgreement: boolean;
  agreementAnalysis: string;
  legalBasis: string[];
}

export interface TriageResult {
  source: "gemini" | "mock";
  modelUsed: string;
  viability: ViabilityStatus;
  viabilityScore: number; // 0 to 100
  viabilitySummary: string;
  legalBasis: string[];
  recommendedMechanism: MechanismType;
  alternativeMechanism?: MechanismType;
  mechanismRationale: string;
  clauseValidity: ClauseValidity;
  clauseAnalysis: string;
  suggestedModelClause?: string;
  mediationEvaluation: MediationEvaluation;
  arbitrationEvaluation: ArbitrationEvaluation;
  estimatedAmountUsd?: number | null;
  matterCategory: string;
  riskFlags: string[];
  requiredDocuments: ChecklistDocument[];
  nextStepSummary: string;
}

export interface FeeLineItem {
  label: string;
  detail: string;
  amount: number;
  taxable: boolean;
}

export interface FeeCalculationResult {
  mechanism: "MEDIACION" | "ARBITRAJE";
  claimType: ClaimType;
  claimAmount: number;
  arbitratorCount: ArbitratorCount;
  lineItems: FeeLineItem[];
  administrativeFee: number;
  professionalHonorarium: number;
  subtotal: number;
  ivaRate: number;
  ivaAmount: number;
  totalWithIva: number;
  paymentSchedule: { stage: string; percentage: number; amount: number }[];
  comparison: {
    camDurationMonthsMin: number;
    camDurationMonthsMax: number;
    camDurationLabel: string;
    judicialDurationMonthsMin: number;
    judicialDurationMonthsMax: number;
    judicialDurationLabel: string;
    estimatedJudicialDirectAndIndirectCost: number;
    estimatedMoneySaved: number;
    estimatedMonthsSaved: number;
    timeReductionPercent: number;
  };
}

export type SecretaryCaseStatus =
  | "ADMITIDO"
  | "PENDIENTE_DOCUMENTOS"
  | "REVISION_JURIDICA"
  | "DERIVADO_ORDINARIA";

export interface SubmittedCase {
  id: string;
  code: string;
  submittedAt: string;
  applicantName: string;
  applicantIdOrRuc: string;
  applicantType: PersonType;
  applicantEmail: string;
  applicantPhone: string;
  counterpartyName: string;
  counterpartyIdOrRuc: string;
  matterCategory: string;
  caseSummary: string;
  arbitrationClause: string;
  mechanism: MechanismType;
  claimType: ClaimType;
  claimAmount: number;
  arbitratorCount: ArbitratorCount;
  totalQuotedUsd: number;
  viability: ViabilityStatus;
  viabilityScore: number;
  clauseValidity: ClauseValidity;
  docsCompleted: number;
  docsTotal: number;
  status: SecretaryCaseStatus;
  assignedUnit: string;
  secretaryNotes: string;
}
