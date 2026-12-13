"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileText,
  Gavel,
  Handshake,
  Info,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  User,
  XCircle,
} from "lucide-react";
import {
  ChecklistDocument,
  MechanismType,
  PersonType,
  TriageResult,
} from "@/lib/types";
import { SAMPLE_CASES, SampleScenario } from "@/lib/triageEngine";

interface TriageAssistantProps {
  caseDescription: string;
  setCaseDescription: (val: string) => void;
  arbitrationClause: string;
  setArbitrationClause: (val: string) => void;
  personType: PersonType;
  setPersonType: (val: PersonType) => void;
  customApiKey: string;
  triageResult: TriageResult | null;
  onTriageComplete: (result: TriageResult) => void;
  onToggleDocument: (docId: string) => void;
  onProceedToSimulator: () => void;
  onProceedToDocuments: () => void;
}

const MECHANISM_LABELS: Record<MechanismType, string> = {
  MEDIACION: "Mediación CAM UEES",
  ARBITRAJE: "Arbitraje CAM UEES",
  JUSTICIA_ORDINARIA: "Justicia Ordinaria / Fiscalía",
};

export default function TriageAssistant({
  caseDescription,
  setCaseDescription,
  arbitrationClause,
  setArbitrationClause,
  personType,
  setPersonType,
  customApiKey,
  triageResult,
  onTriageComplete,
  onToggleDocument,
  onProceedToSimulator,
  onProceedToDocuments,
}: TriageAssistantProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedClause, setCopiedClause] = useState(false);
  const [resultTab, setResultTab] = useState<"MEDIACION" | "ARBITRAJE">(
    "MEDIACION"
  );

  const handleLoadSample = (sample: SampleScenario) => {
    setPersonType(sample.personType);
    setCaseDescription(sample.caseDescription);
    setArbitrationClause(sample.arbitrationClause);
    setError(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (caseDescription.trim().length < 15) {
      setError(
        "Por favor describa brevemente su conflicto (mínimo 15 caracteres) para ejecutar el análisis jurídico."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/triage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caseDescription,
          arbitrationClause,
          personType,
          customApiKey: customApiKey || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Ocurrió un error al analizar el caso.");
        return;
      }
      const typedResult = data as TriageResult;
      onTriageComplete(typedResult);
      setResultTab(
        typedResult.recommendedMechanism === "ARBITRAJE"
          ? "ARBITRAJE"
          : "MEDIACION"
      );
    } catch {
      setError(
        "No se pudo conectar con el servidor de análisis. Intente nuevamente."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyModelClause = () => {
    if (!triageResult?.suggestedModelClause) return;
    navigator.clipboard.writeText(triageResult.suggestedModelClause);
    setCopiedClause(true);
    setTimeout(() => setCopiedClause(false), 2000);
  };

  const completedDocs =
    triageResult?.requiredDocuments.filter((d) => d.checked).length ?? 0;
  const totalDocs = triageResult?.requiredDocuments.length ?? 0;
  const docsProgress =
    totalDocs > 0 ? Math.round((completedDocs / totalDocs) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Columna Izquierda: Formulario de Ingreso */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-[#002B5B] px-6 py-4 text-white flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-200">
              Paso 1 · Admisión Inteligente
            </span>
            <h2 className="text-lg font-bold mt-0.5 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#C8102E] bg-white rounded-full p-0.5" />
              Asistente de Triaje Legal IA
            </h2>
          </div>
        </div>

        <form onSubmit={handleAnalyze} className="p-6 space-y-5">
          {/* Ejemplos rápidos para exposición */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Casos de prueba rápidos (Demostración)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SAMPLE_CASES.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleLoadSample(sample)}
                  className="text-left p-2.5 rounded-xl border border-slate-200 hover:border-[#002B5B] hover:bg-blue-50/40 transition-all group"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-[#002B5B] group-hover:underline line-clamp-1">
                      {sample.label}
                    </span>
                  </div>
                  <span className="inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {sample.badge}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Tipo de solicitante */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Tipo de Solicitante
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPersonType("NATURAL")}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all ${
                  personType === "NATURAL"
                    ? "border-[#002B5B] bg-[#002B5B] text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <User className="w-4 h-4" />
                Persona Natural
              </button>
              <button
                type="button"
                onClick={() => setPersonType("JURIDICA")}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all ${
                  personType === "JURIDICA"
                    ? "border-[#002B5B] bg-[#002B5B] text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Building2 className="w-4 h-4" />
                Persona Jurídica
              </button>
            </div>
          </div>

          {/* Descripción del conflicto */}
          <div>
            <label
              htmlFor="case-description"
              className="block text-sm font-semibold text-slate-800 mb-1.5"
            >
              Describa su problema o controversia con sus propias palabras{" "}
              <span className="text-[#C8102E]">*</span>
            </label>
            <textarea
              id="case-description"
              rows={5}
              value={caseDescription}
              onChange={(e) => setCaseDescription(e.target.value)}
              placeholder="Ej: Firmamos un contrato de suministro en Guayaquil por $45,000 USD. Entregamos la mercadería hace 3 meses según acta, pero el cliente no cancela el saldo pendiente..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#002B5B] focus:border-transparent"
            />
          </div>

          {/* Cláusula arbitral */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="arbitration-clause"
                className="text-sm font-semibold text-slate-800"
              >
                Cláusula Arbitral o de Mediación (si tiene contrato)
              </label>
              <span className="text-[11px] text-slate-500 font-medium">
                Opcional
              </span>
            </div>
            <textarea
              id="arbitration-clause"
              rows={4}
              value={arbitrationClause}
              onChange={(e) => setArbitrationClause(e.target.value)}
              placeholder="Pegue aquí el texto exacto de la cláusula de solución de controversias de su contrato (si existe)..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#002B5B] focus:border-transparent"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 flex items-start gap-2.5 text-xs text-red-800">
              <AlertTriangle className="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-5 rounded-xl bg-[#C8102E] hover:bg-[#A00C24] disabled:opacity-60 text-white font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Analizando según Ley de Arbitraje y Mediación...
              </>
            ) : (
              <>
                <Scale className="w-4 h-4" />
                Evaluar Viabilidad y Cláusula con IA
              </>
            )}
          </button>
        </form>
      </div>

      {/* Columna Derecha: Dictamen de Triaje y Checklist */}
      <div className="lg:col-span-7 space-y-6">
        {!triageResult ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#002B5B]/10 text-[#002B5B] flex items-center justify-center mb-4">
              <Scale className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-[#002B5B]">
              Filtro Jurídico Previo CAM UEES
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto mt-2 leading-relaxed">
              Ingrese su caso o seleccione uno de los escenarios de demostración
              a la izquierda. Nuestra IA experta en la{" "}
              <strong>Ley de Arbitraje y Mediación del Ecuador (LAM)</strong>{" "}
              validará si su asunto es transigible, revisará su cláusula arbitral
              y generará su checklist de requisitos.
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left max-w-xl mx-auto">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold text-[#002B5B]">
                  1. Viabilidad Legal
                </p>
                <p className="text-[11px] text-slate-600 mt-1">
                  Verifica materia transigible (Art. 1 LAM y Art. 190 Const.).
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold text-[#002B5B]">
                  2. Control de Cláusula
                </p>
                <p className="text-[11px] text-slate-600 mt-1">
                  Detecta cláusulas válidas o patológicas (Arts. 5-7 LAM).
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold text-[#002B5B]">
                  3. Checklist Guiado
                </p>
                <p className="text-[11px] text-slate-600 mt-1">
                  Cédula, RUC, nombramiento y soportes exactos antes de pagar.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Card Principal de Resultado con Sub-pestañas Independientes */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              {/* Cabecera resumen */}
              <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-bold text-[#002B5B] bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
                    Recomendación principal:{" "}
                    {MECHANISM_LABELS[triageResult.recommendedMechanism]}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {triageResult.matterCategory}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                      triageResult.source === "gemini"
                        ? "bg-blue-50 text-[#002B5B] border-blue-200"
                        : "bg-slate-100 text-slate-700 border-slate-200"
                    }`}
                  >
                    {triageResult.modelUsed}
                  </span>
                  <span className="text-xs font-extrabold text-[#002B5B] bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-100">
                    Índice: {triageResult.viabilityScore}/100
                  </span>
                </div>
              </div>

              {/* Sub-pestañas separadas: Evaluación de Mediación vs Evaluación de Arbitraje */}
              <div
                role="tablist"
                aria-label="Evaluación separada por mecanismo"
                className="grid grid-cols-2 border-b border-slate-200 bg-slate-100/70 p-1.5 gap-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={resultTab === "MEDIACION"}
                  onClick={() => setResultTab("MEDIACION")}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    resultTab === "MEDIACION"
                      ? "bg-white text-[#002B5B] shadow-sm ring-1 ring-[#002B5B]/15"
                      : "text-slate-600 hover:text-[#002B5B] hover:bg-white/50"
                  }`}
                >
                  <Handshake className="w-4 h-4 shrink-0" />
                  <span>Evaluación de Mediación</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      triageResult.mediationEvaluation.status === "MEDIABLE"
                        ? "bg-emerald-500"
                        : "bg-[#C8102E]"
                    }`}
                  />
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={resultTab === "ARBITRAJE"}
                  onClick={() => setResultTab("ARBITRAJE")}
                  className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    resultTab === "ARBITRAJE"
                      ? "bg-white text-[#002B5B] shadow-sm ring-1 ring-[#002B5B]/15"
                      : "text-slate-600 hover:text-[#002B5B] hover:bg-white/50"
                  }`}
                >
                  <Gavel className="w-4 h-4 shrink-0" />
                  <span>Evaluación de Arbitraje</span>
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      triageResult.arbitrationEvaluation.status ===
                      "PROCEDE_ARBITRAJE"
                        ? "bg-emerald-500"
                        : triageResult.arbitrationEvaluation.status ===
                            "NO_PROCEDE_ARBITRAJE"
                          ? "bg-amber-500"
                          : "bg-[#C8102E]"
                    }`}
                  />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {resultTab === "MEDIACION" ? (
                  /* SUB-PESTAÑA 1: EVALUACIÓN DE MEDIACIÓN */
                  <div className="space-y-5">
                    {/* Insignia grande y clara de Mediación */}
                    <div
                      className={`rounded-2xl p-5 border-2 flex flex-wrap items-center justify-between gap-4 ${
                        triageResult.mediationEvaluation.status === "MEDIABLE"
                          ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                          : "bg-red-50 border-red-300 text-red-950"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                            triageResult.mediationEvaluation.status ===
                            "MEDIABLE"
                              ? "bg-emerald-600 text-white"
                              : "bg-[#C8102E] text-white"
                          }`}
                        >
                          {triageResult.mediationEvaluation.status ===
                          "MEDIABLE" ? (
                            <ShieldCheck className="w-7 h-7" />
                          ) : (
                            <XCircle className="w-7 h-7" />
                          )}
                        </div>
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider opacity-75 block">
                            Dictamen de Admisibilidad · Mediación CAM UEES
                          </span>
                          <h3 className="text-lg sm:text-xl font-extrabold tracking-tight">
                            {triageResult.mediationEvaluation.badgeLabel}
                          </h3>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-extrabold px-3 py-1.5 rounded-full ${
                          triageResult.mediationEvaluation.status === "MEDIABLE"
                            ? "bg-emerald-700 text-white"
                            : "bg-[#C8102E] text-white"
                        }`}
                      >
                        Art. 190 Const. · Art. 43 LAM
                      </span>
                    </div>

                    {/* Explicación de transigibilidad */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#002B5B]">
                        Análisis de Materia Transigible (Art. 190 Constitución y Art. 43 LAM)
                      </h4>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {triageResult.mediationEvaluation.transigibleAnalysis}
                      </p>
                    </div>

                    {/* Aclaración explícita: No requiere cláusula previa */}
                    <div className="p-4 rounded-xl bg-blue-50/80 border border-blue-200 flex items-start gap-3">
                      <Info className="w-5 h-5 text-[#002B5B] shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#002B5B]">
                          Requisito de Cláusula en Mediación
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-800 mt-1 leading-relaxed">
                          {triageResult.mediationEvaluation.noClauseRequiredNote}
                        </p>
                      </div>
                    </div>

                    {/* Efectos y Base Legal */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-white border border-slate-200">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#002B5B] mb-2">
                          Efecto Jurídico / Alcance
                        </h4>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {triageResult.mediationEvaluation.proceduralEffects}
                        </p>
                      </div>

                      <div className="p-4 rounded-xl bg-white border border-slate-200">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#002B5B] mb-2">
                          Fundamento Legal (Mediación)
                        </h4>
                        <ul className="space-y-1.5">
                          {triageResult.mediationEvaluation.legalBasis.map(
                            (item, i) => (
                              <li
                                key={i}
                                className="text-xs text-slate-700 flex items-start gap-2"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#002B5B] shrink-0 mt-0.5" />
                                <span>{item}</span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* SUB-PESTAÑA 2: EVALUACIÓN DE ARBITRAJE */
                  <div className="space-y-5">
                    {/* Insignia grande y clara de Arbitraje */}
                    <div
                      className={`rounded-2xl p-5 border-2 flex flex-wrap items-center justify-between gap-4 ${
                        triageResult.arbitrationEvaluation.status ===
                        "PROCEDE_ARBITRAJE"
                          ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                          : triageResult.arbitrationEvaluation.status ===
                              "NO_PROCEDE_ARBITRAJE"
                            ? "bg-amber-50 border-amber-300 text-amber-950"
                            : "bg-red-50 border-red-300 text-red-950"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                            triageResult.arbitrationEvaluation.status ===
                            "PROCEDE_ARBITRAJE"
                              ? "bg-emerald-600 text-white"
                              : triageResult.arbitrationEvaluation.status ===
                                  "NO_PROCEDE_ARBITRAJE"
                                ? "bg-amber-600 text-white"
                                : "bg-[#C8102E] text-white"
                          }`}
                        >
                          {triageResult.arbitrationEvaluation.status ===
                          "PROCEDE_ARBITRAJE" ? (
                            <ShieldCheck className="w-7 h-7" />
                          ) : triageResult.arbitrationEvaluation.status ===
                              "NO_PROCEDE_ARBITRAJE" ? (
                            <ShieldAlert className="w-7 h-7" />
                          ) : (
                            <XCircle className="w-7 h-7" />
                          )}
                        </div>
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider opacity-75 block">
                            Dictamen de Procedencia · Arbitraje CAM UEES
                          </span>
                          <h3 className="text-lg sm:text-xl font-extrabold tracking-tight">
                            {triageResult.arbitrationEvaluation.badgeLabel}
                          </h3>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-extrabold px-3 py-1.5 rounded-full ${
                          triageResult.arbitrationEvaluation.status ===
                          "PROCEDE_ARBITRAJE"
                            ? "bg-emerald-700 text-white"
                            : triageResult.arbitrationEvaluation.status ===
                                "NO_PROCEDE_ARBITRAJE"
                              ? "bg-amber-700 text-white"
                              : "bg-[#C8102E] text-white"
                        }`}
                      >
                        Arts. 1 y 5–7 LAM
                      </span>
                    </div>

                    {/* Dos filtros legales separados: (a) Materia arbitrable y (b) Convenio arbitral */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Filtro (a) */}
                      <div
                        className={`p-4 rounded-xl border ${
                          triageResult.arbitrationEvaluation.isMatterArbitrable
                            ? "bg-emerald-50/40 border-emerald-200"
                            : "bg-red-50/50 border-red-200"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#002B5B]">
                            Filtro (a): Materia Arbitrable
                          </span>
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                              triageResult.arbitrationEvaluation
                                .isMatterArbitrable
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-red-100 text-[#C8102E]"
                            }`}
                          >
                            {triageResult.arbitrationEvaluation
                              .isMatterArbitrable
                              ? "APROBADO"
                              : "RECHAZADO"}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {
                            triageResult.arbitrationEvaluation
                              .matterArbitrabilityAnalysis
                          }
                        </p>
                      </div>

                      {/* Filtro (b) */}
                      <div
                        className={`p-4 rounded-xl border ${
                          triageResult.arbitrationEvaluation.hasValidAgreement
                            ? "bg-emerald-50/40 border-emerald-200"
                            : "bg-amber-50/50 border-amber-200"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#002B5B]">
                            Filtro (b): Convenio Arbitral (Arts. 5–7 LAM)
                          </span>
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                              triageResult.arbitrationEvaluation
                                .hasValidAgreement
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {triageResult.arbitrationEvaluation
                              .hasValidAgreement
                              ? "VÁLIDO"
                              : triageResult.clauseValidity === "PATOLOGICA"
                                ? "PATOLÓGICA"
                                : "SIN CLÁUSULA / INVÁLIDO"}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">
                          {triageResult.arbitrationEvaluation.agreementAnalysis}
                        </p>
                      </div>
                    </div>

                    {/* Cláusula modelo sugerida si falta o es patológica (y materia sí es arbitrable) */}
                    {triageResult.suggestedModelClause &&
                      triageResult.arbitrationEvaluation.isMatterArbitrable && (
                        <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200">
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-xs font-bold text-[#002B5B]">
                              Cláusula Escalonada Modelo CAM UEES (Para Convenio
                              Arbitral Posterior / Contratos)
                            </span>
                            <button
                              type="button"
                              onClick={handleCopyModelClause}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#002B5B] hover:text-[#C8102E] cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              {copiedClause ? "¡Copiada!" : "Copiar cláusula"}
                            </button>
                          </div>
                          <p className="text-xs text-slate-700 italic leading-relaxed">
                            {triageResult.suggestedModelClause}
                          </p>
                        </div>
                      )}

                    {/* Fundamento Legal de Arbitraje */}
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#002B5B] mb-2">
                        Fundamento Jurídico (Arbitraje Ecuador)
                      </h4>
                      <ul className="space-y-1.5">
                        {triageResult.arbitrationEvaluation.legalBasis.map(
                          (item, i) => (
                            <li
                              key={i}
                              className="text-xs text-slate-700 flex items-start gap-2"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#002B5B] shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Alertas y Observaciones Previas comunes */}
                {triageResult.riskFlags.length > 0 && (
                  <div className="pt-4 border-t border-slate-100">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#C8102E] mb-2">
                      Alertas y Observaciones de Secretaría
                    </h4>
                    <ul className="space-y-1.5">
                      {triageResult.riskFlags.map((flag, i) => (
                        <li
                          key={i}
                          className="text-xs text-slate-700 flex items-start gap-2"
                        >
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <span>{flag}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Checklist Interactivo de Documentos */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-base font-bold text-[#002B5B] flex items-center gap-2">
                    <ClipboardCheck className="w-5 h-5 text-[#C8102E]" />
                    Checklist Interactivo de Documentos Requeridos
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Marque los documentos que ya tiene listos para agilizar la
                    admisión en Secretaría CAM UEES.
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-[#002B5B]">
                    {completedDocs} de {totalDocs} listos ({docsProgress}%)
                  </span>
                  <div className="w-32 h-2 bg-slate-100 rounded-full overflow-hidden mt-1">
                    <div
                      className="h-full bg-[#002B5B] transition-all duration-300"
                      style={{ width: `${docsProgress}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                {triageResult.requiredDocuments.map((doc: ChecklistDocument) => (
                  <label
                    key={doc.id}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                      doc.checked
                        ? "bg-emerald-50/50 border-emerald-200"
                        : "bg-white border-slate-200 hover:border-[#002B5B]/40"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={doc.checked}
                      onChange={() => onToggleDocument(doc.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-[#002B5B] focus:ring-[#002B5B]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm font-semibold ${
                            doc.checked
                              ? "text-emerald-900 line-through"
                              : "text-slate-800"
                          }`}
                        >
                          {doc.label}
                        </span>
                        {doc.required ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-50 text-[#C8102E] border border-red-100">
                            Obligatorio
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            Recomendado / Según caso
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        {doc.description}
                      </p>
                    </div>
                  </label>
                ))}
              </div>

              {/* Botones de flujo hacia siguientes pasos */}
              <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-600 max-w-md">
                  <strong>Siguiente paso:</strong> {triageResult.nextStepSummary}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {triageResult.viability !== "NO_TRANSIGIBLE" && (
                    <>
                      <button
                        type="button"
                        onClick={onProceedToSimulator}
                        className="px-4 py-2.5 rounded-xl bg-[#002B5B] hover:bg-[#001B3A] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        Cotizar Costos y Tiempos
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={onProceedToDocuments}
                        className="px-4 py-2.5 rounded-xl border border-[#002B5B] text-[#002B5B] hover:bg-blue-50 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <FileText className="w-4 h-4" />
                        Ir a Solicitud
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
