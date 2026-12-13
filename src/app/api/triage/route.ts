import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import {
  buildDocumentChecklist,
  CAM_UEES_MODEL_CLAUSE,
  runSimulatedTriage,
} from "@/lib/triageEngine";
import {
  ArbitrationEligibilityStatus,
  ArbitrationEvaluation,
  ClauseValidity,
  MechanismType,
  MediationEligibilityStatus,
  MediationEvaluation,
  PersonType,
  TriageResult,
  ViabilityStatus,
} from "@/lib/types";

export async function GET() {
  const hasKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  return NextResponse.json({
    geminiConfigured: hasKey,
    model: hasKey ? "gemini-2.5-flash" : "simulated-lam-engine",
  });
}

const SYSTEM_INSTRUCTION = `Eres un abogado experto senior en la Ley de Arbitraje y Mediación (LAM) del Ecuador, el Código Orgánico General de Procesos (COGEP), el Art. 190 de la Constitución de la República del Ecuador y el Reglamento General del Centro de Arbitraje y Mediación de la Universidad Espíritu Santo (CAM UEES - Samborondón/Guayaquil).

Tu misión es realizar un triaje legal preliminar estricto, claro y accesible para ciudadanos y empresas antes de ingresar un caso al CAM UEES, entregando SIEMPRE una doble calificación independiente para Mediación y para Arbitraje:

1. Viabilidad general y transigibilidad (Art. 1 y 43 LAM, Art. 190 Constitución):
   - Materias penales (delitos, estafa penal, falsificación penal), tributarias, estado civil, violencia intrafamiliar y el derecho irrenunciable a alimentos NO son transigibles ni arbitrables (NO_TRANSIGIBLE -> JUSTICIA_ORDINARIA).
2. Evaluación independiente de MEDIACIÓN (mediationEvaluation):
   - status: "MEDIABLE" si la materia es transigible en CAM UEES, o "NO_MEDIABLE" si debe derivarse a Justicia Ordinaria/Fiscalía.
   - En transigibleAnalysis explica jurídicamente si la materia es transigible conforme al Art. 190 de la Constitución y Art. 43 LAM.
   - En noClauseRequiredNote aclara EXPLÍCITAMENTE que la Mediación en Ecuador NO requiere cláusula previa en el contrato (Art. 43 LAM).
3. Evaluación independiente de ARBITRAJE (arbitrationEvaluation):
   - Evalúa por separado los dos filtros legales:
     (a) isMatterArbitrable y matterArbitrabilityAnalysis: si la materia es arbitrable/transigible (Art. 1 LAM y Art. 190 Constitución).
     (b) hasValidAgreement y agreementAnalysis: si existe convenio arbitral válido (Arts. 5 al 7 LAM), explicando el motivo exacto de aceptación o rechazo (válida vs. falta de cláusula vs. cláusula patológica/ambigua que mezcla jueces con arbitraje o no designa al CAM UEES).
   - status:
     * "NO_ARBITRABLE" si la materia NO es transigible.
     * "PROCEDE_ARBITRAJE" si la materia es arbitrable Y existe convenio arbitral válido.
     * "NO_PROCEDE_ARBITRAJE" si la materia es arbitrable pero falta cláusula o la cláusula es patológica/inválida.
4. Evaluar clauseValidity (VALIDA | PATOLOGICA | NO_PROPORCIONADA) y recomendar el mecanismo óptimo: MEDIACION, ARBITRAJE o JUSTICIA_ORDINARIA.
5. Extraer una cuantía aproximada en USD si aparece en el texto (o null si no aparece), categoría de materia, alertas de riesgo y documentos adicionales específicos si aplican.

Responde exclusivamente en español ecuatoriano jurídico pero comprensible, en formato JSON estricto.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const caseDescription = String(body?.caseDescription ?? "").trim();
    const arbitrationClause = String(body?.arbitrationClause ?? "").trim();
    const personType: PersonType =
      body?.personType === "JURIDICA" ? "JURIDICA" : "NATURAL";
    const clientApiKey = String(body?.customApiKey ?? "").trim();

    if (caseDescription.length < 15) {
      return NextResponse.json(
        {
          error:
            "Por favor describa su controversia con al menos 15 caracteres para realizar el triaje legal.",
        },
        { status: 400 }
      );
    }

    const envApiKey = process.env.GEMINI_API_KEY?.trim() || "";
    const apiKey = clientApiKey || envApiKey;

    if (!apiKey) {
      const simulated = runSimulatedTriage({
        caseDescription,
        arbitrationClause,
        personType,
      });
      return NextResponse.json(simulated);
    }

    try {
      const ai = new GoogleGenAI({ apiKey });

      const userPrompt = `Analiza el siguiente caso para ingreso al CAM UEES:
- Tipo de solicitante: ${personType === "JURIDICA" ? "Persona Jurídica (Empresa/Compañía)" : "Persona Natural"}
- Relato del conflicto:
"""
${caseDescription}
"""
- Cláusula arbitral proporcionada:
"""
${arbitrationClause || "No se proporcionó cláusula arbitral."}
"""`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: userPrompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          temperature: 0.2,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              viability: {
                type: Type.STRING,
                enum: ["VIABLE", "VIABLE_CON_OBSERVACIONES", "NO_TRANSIGIBLE"],
              },
              viabilityScore: { type: Type.NUMBER },
              viabilitySummary: { type: Type.STRING },
              legalBasis: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              recommendedMechanism: {
                type: Type.STRING,
                enum: ["MEDIACION", "ARBITRAJE", "JUSTICIA_ORDINARIA"],
              },
              alternativeMechanism: {
                type: Type.STRING,
                enum: ["MEDIACION", "ARBITRAJE", "JUSTICIA_ORDINARIA"],
              },
              mechanismRationale: { type: Type.STRING },
              clauseValidity: {
                type: Type.STRING,
                enum: ["VALIDA", "PATOLOGICA", "NO_PROPORCIONADA"],
              },
              clauseAnalysis: { type: Type.STRING },
              mediationEvaluation: {
                type: Type.OBJECT,
                properties: {
                  status: {
                    type: Type.STRING,
                    enum: ["MEDIABLE", "NO_MEDIABLE"],
                  },
                  transigibleAnalysis: { type: Type.STRING },
                  noClauseRequiredNote: { type: Type.STRING },
                  proceduralEffects: { type: Type.STRING },
                  legalBasis: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: [
                  "status",
                  "transigibleAnalysis",
                  "noClauseRequiredNote",
                  "proceduralEffects",
                  "legalBasis",
                ],
              },
              arbitrationEvaluation: {
                type: Type.OBJECT,
                properties: {
                  status: {
                    type: Type.STRING,
                    enum: [
                      "PROCEDE_ARBITRAJE",
                      "NO_PROCEDE_ARBITRAJE",
                      "NO_ARBITRABLE",
                    ],
                  },
                  isMatterArbitrable: { type: Type.BOOLEAN },
                  matterArbitrabilityAnalysis: { type: Type.STRING },
                  hasValidAgreement: { type: Type.BOOLEAN },
                  agreementAnalysis: { type: Type.STRING },
                  legalBasis: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: [
                  "status",
                  "isMatterArbitrable",
                  "matterArbitrabilityAnalysis",
                  "hasValidAgreement",
                  "agreementAnalysis",
                  "legalBasis",
                ],
              },
              estimatedAmountUsd: { type: Type.NUMBER, nullable: true },
              matterCategory: { type: Type.STRING },
              riskFlags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              extraDocumentLabels: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              nextStepSummary: { type: Type.STRING },
            },
            required: [
              "viability",
              "viabilityScore",
              "viabilitySummary",
              "legalBasis",
              "recommendedMechanism",
              "mechanismRationale",
              "clauseValidity",
              "clauseAnalysis",
              "mediationEvaluation",
              "arbitrationEvaluation",
              "matterCategory",
              "riskFlags",
              "nextStepSummary",
            ],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        throw new Error("Empty response from Gemini API");
      }

      const parsed = JSON.parse(rawText);

      const viability: ViabilityStatus = [
        "VIABLE",
        "VIABLE_CON_OBSERVACIONES",
        "NO_TRANSIGIBLE",
      ].includes(parsed.viability)
        ? parsed.viability
        : "VIABLE_CON_OBSERVACIONES";

      const recommendedMechanism: MechanismType = [
        "MEDIACION",
        "ARBITRAJE",
        "JUSTICIA_ORDINARIA",
      ].includes(parsed.recommendedMechanism)
        ? parsed.recommendedMechanism
        : "MEDIACION";

      const clauseValidity: ClauseValidity = [
        "VALIDA",
        "PATOLOGICA",
        "NO_PROPORCIONADA",
      ].includes(parsed.clauseValidity)
        ? parsed.clauseValidity
        : arbitrationClause
          ? "PATOLOGICA"
          : "NO_PROPORCIONADA";

      const baseChecklist = buildDocumentChecklist(
        personType,
        recommendedMechanism,
        Boolean(arbitrationClause)
      );

      const extraLabels: string[] = Array.isArray(parsed.extraDocumentLabels)
        ? parsed.extraDocumentLabels.slice(0, 2)
        : [];

      const extraDocs = extraLabels
        .filter((lbl) => typeof lbl === "string" && lbl.trim().length > 4)
        .map((lbl, idx) => ({
          id: `doc-ai-${idx}`,
          label: lbl.trim(),
          description:
            "Documento adicional sugerido por el análisis de IA según la naturaleza de su caso.",
          required: false,
          checked: false,
          category: "probatorio" as const,
        }));

      const mediationStatus: MediationEligibilityStatus =
        parsed?.mediationEvaluation?.status === "NO_MEDIABLE" ||
        viability === "NO_TRANSIGIBLE"
          ? "NO_MEDIABLE"
          : "MEDIABLE";

      const mediationEvaluation: MediationEvaluation = {
        status: mediationStatus,
        badgeLabel:
          mediationStatus === "MEDIABLE"
            ? "MEDIABLE (Aceptado en CAM UEES)"
            : "NO MEDIABLE (Derivar a Justicia Ordinaria)",
        transigibleAnalysis: String(
          parsed?.mediationEvaluation?.transigibleAnalysis ||
            parsed.viabilitySummary ||
            ""
        ),
        noClauseRequiredNote: String(
          parsed?.mediationEvaluation?.noClauseRequiredNote ||
            "La Mediación conforme al Art. 43 de la Ley de Arbitraje y Mediación NO requiere cláusula previa en el contrato."
        ),
        proceduralEffects: String(
          parsed?.mediationEvaluation?.proceduralEffects ||
            (mediationStatus === "MEDIABLE"
              ? "El Acta de Mediación tiene efecto de sentencia ejecutoriada y cosa juzgada (Art. 47 LAM)."
              : "Derivación recomendada a la Función Judicial / Fiscalía competente.")
        ),
        legalBasis: Array.isArray(parsed?.mediationEvaluation?.legalBasis)
          ? parsed.mediationEvaluation.legalBasis.map(String)
          : [
              "Art. 190 Constitución de la República del Ecuador",
              "Art. 43 y 47 Ley de Arbitraje y Mediación (LAM)",
            ],
      };

      const rawArbStatus = parsed?.arbitrationEvaluation?.status;
      const arbitrationStatus: ArbitrationEligibilityStatus =
        viability === "NO_TRANSIGIBLE" || rawArbStatus === "NO_ARBITRABLE"
          ? "NO_ARBITRABLE"
          : rawArbStatus === "PROCEDE_ARBITRAJE" && clauseValidity === "VALIDA"
            ? "PROCEDE_ARBITRAJE"
            : clauseValidity === "VALIDA" &&
                parsed?.arbitrationEvaluation?.hasValidAgreement === true
              ? "PROCEDE_ARBITRAJE"
              : "NO_PROCEDE_ARBITRAJE";

      const arbitrationEvaluation: ArbitrationEvaluation = {
        status: arbitrationStatus,
        badgeLabel:
          arbitrationStatus === "PROCEDE_ARBITRAJE"
            ? "PROCEDE ARBITRAJE"
            : arbitrationStatus === "NO_ARBITRABLE"
              ? "NO ARBITRABLE (Materia no transigible)"
              : "NO PROCEDE ARBITRAJE (Falta cláusula o cláusula patológica)",
        isMatterArbitrable:
          arbitrationStatus !== "NO_ARBITRABLE" &&
          Boolean(parsed?.arbitrationEvaluation?.isMatterArbitrable ?? true),
        matterArbitrabilityAnalysis: String(
          parsed?.arbitrationEvaluation?.matterArbitrabilityAnalysis ||
            parsed.viabilitySummary ||
            ""
        ),
        hasValidAgreement:
          arbitrationStatus === "PROCEDE_ARBITRAJE" &&
          Boolean(parsed?.arbitrationEvaluation?.hasValidAgreement ?? true),
        agreementAnalysis: String(
          parsed?.arbitrationEvaluation?.agreementAnalysis ||
            parsed.clauseAnalysis ||
            ""
        ),
        legalBasis: Array.isArray(parsed?.arbitrationEvaluation?.legalBasis)
          ? parsed.arbitrationEvaluation.legalBasis.map(String)
          : [
              "Art. 1 Ley de Arbitraje y Mediación (LAM)",
              "Arts. 5 al 7 Ley de Arbitraje y Mediación (LAM)",
            ],
      };

      const result: TriageResult = {
        source: "gemini",
        modelUsed: "Gemini 2.5 Flash (Google AI)",
        viability,
        viabilityScore: Math.max(
          0,
          Math.min(100, Math.round(Number(parsed.viabilityScore) || 75))
        ),
        viabilitySummary: String(parsed.viabilitySummary || ""),
        legalBasis: Array.isArray(parsed.legalBasis)
          ? parsed.legalBasis.map(String)
          : [],
        recommendedMechanism,
        alternativeMechanism: [
          "MEDIACION",
          "ARBITRAJE",
          "JUSTICIA_ORDINARIA",
        ].includes(parsed.alternativeMechanism)
          ? parsed.alternativeMechanism
          : undefined,
        mechanismRationale: String(parsed.mechanismRationale || ""),
        clauseValidity,
        clauseAnalysis: String(parsed.clauseAnalysis || ""),
        suggestedModelClause:
          clauseValidity !== "VALIDA" ? CAM_UEES_MODEL_CLAUSE : undefined,
        mediationEvaluation,
        arbitrationEvaluation,
        estimatedAmountUsd:
          typeof parsed.estimatedAmountUsd === "number" &&
          parsed.estimatedAmountUsd > 0
            ? parsed.estimatedAmountUsd
            : null,
        matterCategory: String(
          parsed.matterCategory || "Controversia Civil / Mercantil"
        ),
        riskFlags: Array.isArray(parsed.riskFlags)
          ? parsed.riskFlags.map(String)
          : [],
        requiredDocuments: [...baseChecklist, ...extraDocs],
        nextStepSummary: String(parsed.nextStepSummary || ""),
      };

      return NextResponse.json(result);
    } catch (geminiError) {
      console.error(
        "Gemini API fallback triggered:",
        geminiError instanceof Error ? geminiError.message : geminiError
      );
      const fallback = runSimulatedTriage({
        caseDescription,
        arbitrationClause,
        personType,
      });
      fallback.riskFlags = [
        ...fallback.riskFlags,
        "Aviso técnico: No se pudo conectar con Gemini API en este momento; se utilizó el motor jurídico simulado de respaldo.",
      ];
      return NextResponse.json(fallback);
    }
  } catch {
    return NextResponse.json(
      { error: "Solicitud inválida al analizar el caso." },
      { status: 400 }
    );
  }
}
