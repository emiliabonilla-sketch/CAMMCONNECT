"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calculator,
  CheckCircle2,
  Eye,
  EyeOff,
  ExternalLink,
  FileText,
  Inbox,
  KeyRound,
  Scale,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import TriageAssistant from "./TriageAssistant";
import CostSimulator from "./CostSimulator";
import DocumentGenerator, { PartyFormData } from "./DocumentGenerator";
import SecretaryDashboard from "./SecretaryDashboard";
import {
  ArbitratorCount,
  ClaimType,
  PersonType,
  SecretaryCaseStatus,
  SubmittedCase,
  TriageResult,
} from "@/lib/types";
import { calculateCamFees } from "@/lib/feeCalculator";
import { INITIAL_SECRETARY_CASES } from "@/lib/triageEngine";

type AppTab = "TRIAJE" | "SIMULADOR" | "DOCUMENTOS" | "SECRETARIO";

export default function CamConnectApp() {
  const [activeTab, setActiveTab] = useState<AppTab>("TRIAJE");
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(
    null
  );
  const [customApiKey, setCustomApiKey] = useState<string>("");
  const [showApiModal, setShowApiModal] = useState<boolean>(false);
  const [draftApiKey, setDraftApiKey] = useState<string>("");
  const [showKeyText, setShowKeyText] = useState<boolean>(false);

  // Estado del Paso 1: Triaje Legal
  const [personType, setPersonType] = useState<PersonType>("JURIDICA");
  const [caseDescription, setCaseDescription] = useState("");
  const [arbitrationClause, setArbitrationClause] = useState("");
  const [triageResult, setTriageResult] = useState<TriageResult | null>(null);

  // Estado del Paso 2: Simulador de Costos y Tiempos
  const [simMechanism, setSimMechanism] = useState<"MEDIACION" | "ARBITRAJE">(
    "ARBITRAJE"
  );
  const [claimType, setClaimType] = useState<ClaimType>("DETERMINADA");
  const [claimAmount, setClaimAmount] = useState<number>(60000);
  const [arbitratorCount, setArbitratorCount] = useState<ArbitratorCount>(1);
  const [extraMediationHours, setExtraMediationHours] = useState<number>(0);

  // Estado del Paso 3: Datos de Partes para Solicitud y Proforma
  const [partyData, setPartyData] = useState<PartyFormData>({
    applicantName: "",
    applicantIdOrRuc: "",
    legalRepName: "",
    applicantEmail: "",
    applicantPhone: "",
    applicantAddress: "Samborondón / Guayaquil, Ecuador",
    counterpartyName: "",
    counterpartyIdOrRuc: "",
    counterpartyNotification: "",
  });

  // Estado de Vista Secretario CAM
  const [secretaryCases, setSecretaryCases] = useState<SubmittedCase[]>(
    INITIAL_SECRETARY_CASES
  );
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    INITIAL_SECRETARY_CASES[0].id
  );

  useEffect(() => {
    try {
      const savedKey = window.localStorage.getItem("cam_uees_gemini_key") || "";
      if (savedKey) {
        setCustomApiKey(savedKey);
        setDraftApiKey(savedKey);
      }
    } catch {
      // Ignore storage access errors
    }

    fetch("/api/triage")
      .then((res) => res.json())
      .then((data) => {
        setGeminiConfigured(Boolean(data?.geminiConfigured));
      })
      .catch(() => {
        setGeminiConfigured(false);
      });
  }, []);

  const handleOpenApiModal = () => {
    setDraftApiKey(customApiKey);
    setShowKeyText(false);
    setShowApiModal(true);
  };

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftApiKey.trim();
    setCustomApiKey(cleaned);
    try {
      if (cleaned) {
        window.localStorage.setItem("cam_uees_gemini_key", cleaned);
      } else {
        window.localStorage.removeItem("cam_uees_gemini_key");
      }
    } catch {
      // Ignore storage errors
    }
    setShowApiModal(false);
  };

  const handleClearApiKey = () => {
    setCustomApiKey("");
    setDraftApiKey("");
    try {
      window.localStorage.removeItem("cam_uees_gemini_key");
    } catch {
      // Ignore storage errors
    }
  };

  const feeResult = useMemo(
    () =>
      calculateCamFees({
        mechanism: simMechanism,
        claimType,
        claimAmount,
        arbitratorCount,
        extraMediationHours,
      }),
    [simMechanism, claimType, claimAmount, arbitratorCount, extraMediationHours]
  );

  const handleTriageComplete = (result: TriageResult) => {
    setTriageResult(result);
    if (result.recommendedMechanism === "MEDIACION") {
      setSimMechanism("MEDIACION");
    } else if (result.recommendedMechanism === "ARBITRAJE") {
      setSimMechanism("ARBITRAJE");
    }
    if (result.estimatedAmountUsd && result.estimatedAmountUsd > 0) {
      setClaimType("DETERMINADA");
      setClaimAmount(result.estimatedAmountUsd);
    }
  };

  const handleToggleDocument = (docId: string) => {
    if (!triageResult) return;
    setTriageResult({
      ...triageResult,
      requiredDocuments: triageResult.requiredDocuments.map((doc) =>
        doc.id === docId ? { ...doc, checked: !doc.checked } : doc
      ),
    });
  };

  const handleSubmitToSecretary = (): string => {
    const nextNum = 143 + (secretaryCases.length - INITIAL_SECRETARY_CASES.length);
    const code = `CAM-2026-0${nextNum}`;
    const docsCompleted =
      triageResult?.requiredDocuments.filter((d) => d.checked).length ?? 0;
    const docsTotal = triageResult?.requiredDocuments.length ?? 4;

    const derivedStatus: SecretaryCaseStatus =
      triageResult?.viability === "NO_TRANSIGIBLE"
        ? "DERIVADO_ORDINARIA"
        : docsCompleted < docsTotal
          ? "PENDIENTE_DOCUMENTOS"
          : triageResult?.clauseValidity === "PATOLOGICA"
            ? "REVISION_JURIDICA"
            : "ADMITIDO";

    const newCase: SubmittedCase = {
      id: `case-${Date.now()}`,
      code,
      submittedAt: new Intl.DateTimeFormat("es-EC", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date()),
      applicantName:
        partyData.applicantName.trim() ||
        (personType === "JURIDICA"
          ? "Empresa Solicitante Demo S.A."
          : "Solicitante Ciudadano"),
      applicantIdOrRuc: partyData.applicantIdOrRuc.trim() || "0990000000001",
      applicantType: personType,
      applicantEmail: partyData.applicantEmail.trim() || "contacto@usuario.ec",
      applicantPhone: partyData.applicantPhone.trim() || "0990000000",
      counterpartyName:
        partyData.counterpartyName.trim() || "Contraparte por Notificar",
      counterpartyIdOrRuc: partyData.counterpartyIdOrRuc.trim() || "Por verificar",
      matterCategory:
        triageResult?.matterCategory || "Controversia Civil / Mercantil",
      caseSummary:
        caseDescription.trim() ||
        "Solicitud ingresada desde el portal CAM UEES Connect.",
      arbitrationClause: arbitrationClause.trim(),
      mechanism:
        triageResult?.recommendedMechanism === "JUSTICIA_ORDINARIA"
          ? "JUSTICIA_ORDINARIA"
          : simMechanism,
      claimType,
      claimAmount: claimType === "DETERMINADA" ? claimAmount : 0,
      arbitratorCount,
      totalQuotedUsd:
        triageResult?.recommendedMechanism === "JUSTICIA_ORDINARIA"
          ? 0
          : feeResult.totalWithIva,
      viability: triageResult?.viability || "VIABLE",
      viabilityScore: triageResult?.viabilityScore || 88,
      clauseValidity: triageResult?.clauseValidity || "NO_PROPORCIONADA",
      docsCompleted,
      docsTotal,
      status: derivedStatus,
      assignedUnit:
        derivedStatus === "ADMITIDO"
          ? simMechanism === "ARBITRAJE"
            ? "Secretaría Arbitral - Samborondón"
            : "Centro de Mediación - Guayaquil"
          : "Revisión de Admisibilidad",
      secretaryNotes:
        derivedStatus === "ADMITIDO"
          ? "Caso ingresado desde CAM UEES Connect con triaje favorable y documentación verificada."
          : "Ingresado desde CAM UEES Connect. Revisar requisitos pendientes o cláusula.",
    };

    setSecretaryCases((prev) => [newCase, ...prev]);
    setSelectedCaseId(newCase.id);
    return code;
  };

  const handleUpdateSecretaryStatus = (
    caseId: string,
    status: SecretaryCaseStatus,
    assignedUnit?: string
  ) => {
    setSecretaryCases((prev) =>
      prev.map((c) =>
        c.id === caseId
          ? {
              ...c,
              status,
              assignedUnit: assignedUnit || c.assignedUnit,
            }
          : c
      )
    );
  };

  const handleUpdateSecretaryNotes = (caseId: string, notes: string) => {
    setSecretaryCases((prev) =>
      prev.map((c) => (c.id === caseId ? { ...c, secretaryNotes: notes } : c))
    );
  };

  const tabs: {
    id: AppTab;
    label: string;
    shortDesc: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: "TRIAJE",
      label: "1. Triaje Legal IA",
      shortDesc: "Viabilidad y Cláusula",
      icon: <Sparkles className="w-4 h-4" />,
    },
    {
      id: "SIMULADOR",
      label: "2. Simulador de Costos",
      shortDesc: "Tarifas, IVA 15% y Ahorro",
      icon: <Calculator className="w-4 h-4" />,
    },
    {
      id: "DOCUMENTOS",
      label: "3. Solicitud y Proforma",
      shortDesc: "Borrador Oficial y Pago",
      icon: <FileText className="w-4 h-4" />,
    },
    {
      id: "SECRETARIO",
      label: "Vista Secretario CAM",
      shortDesc: "Bandeja Pre-Filtrada",
      icon: <Inbox className="w-4 h-4" />,
      badge: secretaryCases.length,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header Institucional UEES */}
      <header className="bg-[#002B5B] text-white border-b-4 border-[#C8102E] sticky top-0 z-30 shadow-md no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-18 py-3 flex flex-wrap items-center justify-between gap-3">
            {/* Marca CAM UEES */}
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-white text-[#002B5B] flex items-center justify-center shadow-sm border-2 border-[#C8102E] shrink-0">
                <Scale className="w-6 h-6 text-[#002B5B]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg sm:text-xl font-extrabold tracking-tight leading-none">
                    CAM UEES <span className="text-red-300">Connect</span>
                  </h1>
                  <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-white/15 text-blue-100">
                    Ecuador
                  </span>
                </div>
                <p className="text-[11px] text-blue-200 mt-1">
                  Centro de Arbitraje y Mediación · Universidad Espíritu Santo
                </p>
              </div>
            </div>

            {/* Estado de Gemini API + Botón Configurar API Key */}
            <div className="flex flex-wrap items-center gap-2">
              {geminiConfigured !== null && (
                <div
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                    customApiKey || geminiConfigured
                      ? "bg-emerald-500/20 border-emerald-300/50 text-emerald-100"
                      : "bg-white/10 border-white/20 text-blue-100"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      customApiKey || geminiConfigured
                        ? "bg-emerald-400"
                        : "bg-amber-300"
                    }`}
                  />
                  {customApiKey
                    ? "Gemini conectado (Navegador)"
                    : geminiConfigured
                      ? "Gemini conectado (Servidor)"
                      : "Modo Demostración Simulado"}
                </div>
              )}

              <button
                type="button"
                onClick={handleOpenApiModal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-[#002B5B] hover:bg-blue-50 border border-white/80 shadow-sm transition-all cursor-pointer"
                title="Configurar clave API de Google Gemini"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#C8102E]" />
                API Gemini
              </button>
            </div>
          </div>

          {/* Navegación por Pestañas */}
          <nav
            aria-label="Navegación principal"
            className="flex items-center gap-1.5 overflow-x-auto pb-2.5 pt-1"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? "bg-white text-[#002B5B] shadow-sm"
                      : "text-blue-100 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className={active ? "text-[#C8102E]" : "text-blue-200"}>
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                  {typeof tab.badge === "number" && (
                    <span
                      className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        active
                          ? "bg-[#C8102E] text-white"
                          : "bg-white/20 text-white"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Contenido Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-7">
        {activeTab === "TRIAJE" && (
          <TriageAssistant
            caseDescription={caseDescription}
            setCaseDescription={setCaseDescription}
            arbitrationClause={arbitrationClause}
            setArbitrationClause={setArbitrationClause}
            personType={personType}
            setPersonType={setPersonType}
            customApiKey={customApiKey}
            triageResult={triageResult}
            onTriageComplete={handleTriageComplete}
            onToggleDocument={handleToggleDocument}
            onProceedToSimulator={() => setActiveTab("SIMULADOR")}
            onProceedToDocuments={() => setActiveTab("DOCUMENTOS")}
          />
        )}

        {activeTab === "SIMULADOR" && (
          <CostSimulator
            mechanism={simMechanism}
            setMechanism={setSimMechanism}
            claimType={claimType}
            setClaimType={setClaimType}
            claimAmount={claimAmount}
            setClaimAmount={setClaimAmount}
            arbitratorCount={arbitratorCount}
            setArbitratorCount={setArbitratorCount}
            extraMediationHours={extraMediationHours}
            setExtraMediationHours={setExtraMediationHours}
            feeResult={feeResult}
            onProceedToDocuments={() => setActiveTab("DOCUMENTOS")}
          />
        )}

        {activeTab === "DOCUMENTOS" && (
          <DocumentGenerator
            personType={personType}
            caseDescription={caseDescription}
            arbitrationClause={arbitrationClause}
            triageResult={triageResult}
            feeResult={feeResult}
            partyData={partyData}
            setPartyData={setPartyData}
            onSubmitToSecretary={handleSubmitToSecretary}
            onGoToSecretary={() => setActiveTab("SECRETARIO")}
          />
        )}

        {activeTab === "SECRETARIO" && (
          <SecretaryDashboard
            cases={secretaryCases}
            selectedCaseId={selectedCaseId}
            onSelectCase={setSelectedCaseId}
            onUpdateStatus={handleUpdateSecretaryStatus}
            onUpdateNotes={handleUpdateSecretaryNotes}
          />
        )}
      </main>

      {/* Modal de Configuración de API Key de Gemini */}
      {showApiModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="bg-[#002B5B] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-5 h-5 text-red-300" />
                <div>
                  <h3 className="text-base font-bold">
                    Configuración de API Gemini
                  </h3>
                  <p className="text-[11px] text-blue-200">
                    Conecta Google AI Studio en segundos para el Triaje Legal IA
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowApiModal(false)}
                className="p-1 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveApiKey} className="p-6 space-y-4">
              {/* Estado actual */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <p className="font-bold text-[#002B5B] flex items-center gap-1.5">
                  <CheckCircle2
                    className={`w-4 h-4 ${
                      customApiKey || geminiConfigured
                        ? "text-emerald-600"
                        : "text-amber-500"
                    }`}
                  />
                  Estado actual:{" "}
                  {customApiKey
                    ? "Conectado mediante clave guardada en este navegador"
                    : geminiConfigured
                      ? "Conectado mediante variable de entorno del servidor (GEMINI_API_KEY)"
                      : "Modo Demostración Simulado (sin API Key activa)"}
                </p>
                <p className="text-slate-600">
                  Si pegas tu clave aquí, se guardará únicamente en tu navegador
                  (`localStorage`) para probar la app de inmediato sin reiniciar
                  el servidor.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="gemini-api-key-input"
                    className="text-xs font-bold text-slate-800"
                  >
                    Tu Gemini API Key
                  </label>
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] font-semibold text-[#002B5B] hover:text-[#C8102E] inline-flex items-center gap-1"
                  >
                    Obtener clave en Google AI Studio
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <div className="relative">
                  <input
                    id="gemini-api-key-input"
                    type={showKeyText ? "text" : "password"}
                    value={draftApiKey}
                    onChange={(e) => setDraftApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full rounded-xl border border-slate-300 pl-3.5 pr-10 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#002B5B]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKeyText((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    title={showKeyText ? "Ocultar clave" : "Mostrar clave"}
                  >
                    {showKeyText ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100 text-[11px] text-slate-700 leading-relaxed">
                <strong className="text-[#002B5B]">
                  Para producción (Vercel / Railway / servidor):
                </strong>{" "}
                también puedes definir{" "}
                <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono">
                  GEMINI_API_KEY
                </code>{" "}
                en el archivo{" "}
                <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono">
                  .env.local
                </code>{" "}
                o en las variables de entorno de tu plataforma de despliegue para
                que todos los usuarios usen la clave del servidor automáticamente.
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                {customApiKey ? (
                  <button
                    type="button"
                    onClick={handleClearApiKey}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-[#C8102E] hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Quitar clave local
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowApiModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#002B5B] hover:bg-[#001B3A] text-white text-xs font-bold cursor-pointer"
                  >
                    Guardar y Conectar
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer Institucional */}
      <footer className="bg-white border-t border-slate-200 py-5 mt-10 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#002B5B]" />
            <span>
              <strong className="text-[#002B5B]">CAM UEES Connect</strong> ·
              Centro de Arbitraje y Mediación de la Universidad Espíritu Santo
              (Samborondón / Guayaquil, Ecuador).
            </span>
          </div>
          <p>
            Orientación preliminar automatizada sujeta a calificación formal de
            Secretaría conforme a la Ley de Arbitraje y Mediación (LAM).
          </p>
        </div>
      </footer>
    </div>
  );
}
