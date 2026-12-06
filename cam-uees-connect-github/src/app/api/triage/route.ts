import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import {
  buildDocumentChecklist,
  CAM_UEES_MODEL_CLAUSE,
  runSimulatedTriage,
} from "@/lib/triageEngine";
import {
  ClauseValidity,
  MechanismType,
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

Tu misión es realizar un triaje legal preliminar estricto, claro y accesible para ciudadanos y empresas antes de ingresar un caso al CAM UEES:
1. Determinar si el conflicto es legalmente viable/transigible (Art. 1 y 43 LAM). Recuerda que materias penales (delitos, estafa penal, falsificación penal), tributarias, estado civil, violencia intrafamiliar y el derecho irrenunciable a alimentos NO son arbitrables (NO_TRANSIGIBLE -> JUSTICIA_ORDINARIA).
2. Evaluar la validez de la cláusula arbitral si el usuario la proporciona:
   - VALIDA: Designa inequívocamente arbitraje y al CAM UEES (o centro identificable sin contradicción) conforme Arts. 5 y 6 LAM.
   - PATOLOGICA: Mezcla jueces ordinarios con arbitraje, es ambigua, o no especifica claramente el centro o mecanismo.
   - NO_PROPORCIONADA: No hay cláusula escrita. Nota: La Mediación NO requiere cláusula previa (Art. 43 LAM).
3. Recomendar el mecanismo óptimo: MEDIACION, ARBITRAJE o JUSTICIA_ORDINARIA.
4. Extraer una cuantía aproximada en USD si aparece en el texto (o null si no aparece).
5. Identificar categoría de materia, fundamento legal ecuatoriano exacto, banderas de riesgo y documentos adicionales específicos si aplican.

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
