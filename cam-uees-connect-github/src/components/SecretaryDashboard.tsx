"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  FileWarning,
  Filter,
  FolderCheck,
  Search,
  ShieldCheck,
  UserCheck,
  XCircle,
} from "lucide-react";
import {
  MechanismType,
  SecretaryCaseStatus,
  SubmittedCase,
} from "@/lib/types";
import { formatUsd } from "@/lib/feeCalculator";

interface SecretaryDashboardProps {
  cases: SubmittedCase[];
  selectedCaseId: string;
  onSelectCase: (id: string) => void;
  onUpdateStatus: (
    caseId: string,
    status: SecretaryCaseStatus,
    assignedUnit?: string
  ) => void;
  onUpdateNotes: (caseId: string, notes: string) => void;
}

const STATUS_CONFIG: Record<
  SecretaryCaseStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  ADMITIDO: {
    label: "Admitido / Listo para Sala",
    bg: "bg-emerald-50",
    text: "text-emerald-800",
    border: "border-emerald-200",
  },
  PENDIENTE_DOCUMENTOS: {
    label: "Pendiente Documentación",
    bg: "bg-amber-50",
    text: "text-amber-900",
    border: "border-amber-200",
  },
  REVISION_JURIDICA: {
    label: "En Revisión Jurídica",
    bg: "bg-blue-50",
    text: "text-[#002B5B]",
    border: "border-blue-200",
  },
  DERIVADO_ORDINARIA: {
    label: "Filtrado / No Transigible",
    bg: "bg-red-50",
    text: "text-[#C8102E]",
    border: "border-red-200",
  },
};

const MECHANISM_BADGE: Record<MechanismType, string> = {
  MEDIACION: "Mediación",
  ARBITRAJE: "Arbitraje",
  JUSTICIA_ORDINARIA: "Justicia Ordinaria",
};

export default function SecretaryDashboard({
  cases,
  selectedCaseId,
  onSelectCase,
  onUpdateStatus,
  onUpdateNotes,
}: SecretaryDashboardProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    SecretaryCaseStatus | "ALL"
  >("ALL");
  const [mechanismFilter, setMechanismFilter] = useState<
    MechanismType | "ALL"
  >("ALL");

  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      if (statusFilter !== "ALL" && c.status !== statusFilter) return false;
      if (mechanismFilter !== "ALL" && c.mechanism !== mechanismFilter)
        return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${c.code} ${c.applicantName} ${c.counterpartyName} ${c.matterCategory}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [cases, statusFilter, mechanismFilter, searchQuery]);

  const selectedCase =
    cases.find((c) => c.id === selectedCaseId) ||
    filteredCases[0] ||
    cases[0] ||
    null;

  const stats = useMemo(() => {
    const total = cases.length;
    const admitted = cases.filter((c) => c.status === "ADMITIDO").length;
    const filteredOutOrPending = cases.filter(
      (c) =>
        c.status === "DERIVADO_ORDINARIA" ||
        c.status === "PENDIENTE_DOCUMENTOS"
    ).length;
    const totalClaimUsd = cases
      .filter((c) => c.status !== "DERIVADO_ORDINARIA")
      .reduce((acc, c) => acc + (c.claimAmount || 0), 0);
    return { total, admitted, filteredOutOrPending, totalClaimUsd };
  }, [cases]);

  return (
    <div className="space-y-6">
      {/* Banner Informativo Vista Secretario */}
      <div className="bg-gradient-to-r from-[#002B5B] to-[#001B3A] rounded-2xl p-6 text-white flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C8102E] text-[11px] font-bold uppercase tracking-wider">
            Panel Administrativo · Secretaría General CAM UEES
          </span>
          <h2 className="text-xl font-extrabold mt-2">
            Bandeja de Casos Pre-Filtrados y Ordenados por Triaje IA
          </h2>
          <p className="text-xs text-blue-100 mt-1 max-w-2xl">
            Los expedientes ingresan validados en arbitrabilidad, cláusula,
            cuantía proformada y checklist documental, evitando reprocesos en
            ventanilla.
          </p>
        </div>
        <div className="text-right text-xs text-blue-200">
          <p className="font-semibold text-white">
            Sede Samborondón · Oficina Guayaquil
          </p>
          <p>Recepción Digital CAM UEES Connect</p>
        </div>
      </div>

      {/* KPIs de Secretaría */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Casos Recibidos
            </span>
            <ClipboardList className="w-4 h-4 text-[#002B5B]" />
          </div>
          <p className="text-2xl font-extrabold text-[#002B5B] mt-1">
            {stats.total}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            100% con pre-análisis jurídico
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Listos para Audiencia / Árbitro
            </span>
            <FolderCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">
            {stats.admitted}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Checklist documental completo
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Filtrados / Subsanación Previa
            </span>
            <FileWarning className="w-4 h-4 text-[#C8102E]" />
          </div>
          <p className="text-2xl font-extrabold text-[#C8102E] mt-1">
            {stats.filteredOutOrPending}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Evitan ingresos improcedentes
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Cuantía Total en Gestión
            </span>
            <DollarSign className="w-4 h-4 text-[#002B5B]" />
          </div>
          <p className="text-2xl font-extrabold text-[#002B5B] mt-1">
            {formatUsd(stats.totalClaimUsd)}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Casos transigibles activos
          </p>
        </div>
      </div>

      {/* Filtros y Buscador */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por código (CAM-2026...), parte o materia..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#002B5B]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as SecretaryCaseStatus | "ALL")
            }
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#002B5B]"
          >
            <option value="ALL">Todos los estados</option>
            <option value="ADMITIDO">Admitidos</option>
            <option value="PENDIENTE_DOCUMENTOS">Pendiente Documentos</option>
            <option value="REVISION_JURIDICA">En Revisión Jurídica</option>
            <option value="DERIVADO_ORDINARIA">Filtrados / No Transigibles</option>
          </select>

          <select
            value={mechanismFilter}
            onChange={(e) =>
              setMechanismFilter(e.target.value as MechanismType | "ALL")
            }
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#002B5B]"
          >
            <option value="ALL">Todos los mecanismos</option>
            <option value="ARBITRAJE">Arbitraje</option>
            <option value="MEDIACION">Mediación</option>
            <option value="JUSTICIA_ORDINARIA">Justicia Ordinaria</option>
          </select>
        </div>
      </div>

      {/* Lista de Expedientes + Detalle */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Lista ordenada */}
        <div className="lg:col-span-7 space-y-3">
          {filteredCases.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No se encontraron expedientes con los filtros seleccionados.
            </div>
          ) : (
            filteredCases.map((item) => {
              const st = STATUS_CONFIG[item.status];
              const isSelected = selectedCase?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectCase(item.id)}
                  className={`w-full text-left bg-white rounded-2xl border p-4 transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#002B5B] ring-2 ring-[#002B5B]/15 shadow-sm"
                      : "border-slate-200 hover:border-[#002B5B]/50"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-[#002B5B] bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-100">
                        {item.code}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {MECHANISM_BADGE[item.mechanism]}
                      </span>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {item.submittedAt}
                      </span>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${st.bg} ${st.text} ${st.border}`}
                    >
                      {st.label}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900">
                    {item.applicantName}{" "}
                    <span className="text-slate-400 font-normal">vs.</span>{" "}
                    {item.counterpartyName}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                    {item.caseSummary}
                  </p>

                  <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-[11px]">
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-slate-700">
                        Viabilidad IA:{" "}
                        <strong
                          className={
                            item.viabilityScore >= 80
                              ? "text-emerald-700"
                              : item.viabilityScore >= 50
                                ? "text-amber-700"
                                : "text-[#C8102E]"
                          }
                        >
                          {item.viabilityScore}/100
                        </strong>
                      </span>
                      <span className="text-slate-500">
                        Docs:{" "}
                        <strong className="text-slate-800">
                          {item.docsCompleted}/{item.docsTotal}
                        </strong>
                      </span>
                    </div>

                    <div className="font-bold text-[#002B5B]">
                      {item.claimType === "DETERMINADA" && item.claimAmount > 0
                        ? `Cuantía: ${formatUsd(item.claimAmount)}`
                        : "Cuantía Indeterminada / N/A"}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Panel Derecho: Expediente Detallado para el Secretario */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden sticky top-20">
          {!selectedCase ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Seleccione un expediente para ver su ficha de triaje.
            </div>
          ) : (
            <>
              <div className="bg-slate-50 px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Ficha de Secretaría · {selectedCase.code}
                  </span>
                  <h3 className="text-base font-extrabold text-[#002B5B]">
                    {selectedCase.matterCategory}
                  </h3>
                </div>
                <span
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                    STATUS_CONFIG[selectedCase.status].bg
                  } ${STATUS_CONFIG[selectedCase.status].text} ${
                    STATUS_CONFIG[selectedCase.status].border
                  }`}
                >
                  {STATUS_CONFIG[selectedCase.status].label}
                </span>
              </div>

              <div className="p-5 space-y-4 text-xs">
                {/* Partes */}
                <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <span className="text-slate-500 block">Solicitante:</span>
                    <strong className="text-slate-900">
                      {selectedCase.applicantName}
                    </strong>
                    <p className="text-slate-500 mt-0.5">
                      CI/RUC: {selectedCase.applicantIdOrRuc}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Contraparte:</span>
                    <strong className="text-slate-900">
                      {selectedCase.counterpartyName}
                    </strong>
                    <p className="text-slate-500 mt-0.5">
                      CI/RUC: {selectedCase.counterpartyIdOrRuc || "Por verificar"}
                    </p>
                  </div>
                </div>

                {/* Indicadores de Triaje */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 block">
                      Score Triaje
                    </span>
                    <strong className="text-sm text-[#002B5B]">
                      {selectedCase.viabilityScore}/100
                    </strong>
                  </div>
                  <div className="p-2.5 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 block">
                      Cláusula
                    </span>
                    <strong className="text-xs text-slate-800">
                      {selectedCase.clauseValidity === "VALIDA"
                        ? "Válida"
                        : selectedCase.clauseValidity === "PATOLOGICA"
                          ? "Patológica"
                          : "Sin cláusula"}
                    </strong>
                  </div>
                  <div className="p-2.5 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-500 block">
                      Proforma (IVA)
                    </span>
                    <strong className="text-xs text-[#002B5B]">
                      {selectedCase.totalQuotedUsd > 0
                        ? formatUsd(selectedCase.totalQuotedUsd)
                        : "N/A"}
                    </strong>
                  </div>
                </div>

                {/* Resumen y Cláusula */}
                <div>
                  <span className="font-bold text-[#002B5B] block mb-1">
                    Síntesis del Conflicto
                  </span>
                  <p className="text-slate-700 leading-relaxed">
                    {selectedCase.caseSummary}
                  </p>
                </div>

                {selectedCase.arbitrationClause && (
                  <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100">
                    <span className="font-bold text-[#002B5B] block mb-1">
                      Cláusula Contractual Aportada
                    </span>
                    <p className="italic text-slate-700">
                      &quot;{selectedCase.arbitrationClause}&quot;
                    </p>
                  </div>
                )}

                {/* Notas del Secretario */}
                <div>
                  <label className="font-bold text-[#002B5B] block mb-1">
                    Observaciones de Secretaría / Sala Asignada (
                    {selectedCase.assignedUnit})
                  </label>
                  <textarea
                    rows={3}
                    value={selectedCase.secretaryNotes}
                    onChange={(e) =>
                      onUpdateNotes(selectedCase.id, e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#002B5B]"
                  />
                </div>

                {/* Acciones del Secretario */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px] block">
                    Acciones de Gestión CAM UEES
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateStatus(
                          selectedCase.id,
                          "ADMITIDO",
                          selectedCase.mechanism === "ARBITRAJE"
                            ? "Secretaría Arbitral - Sala 1 (Samborondón)"
                            : "Centro de Mediación - Oficina Guayaquil"
                        )
                      }
                      className="py-2 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Admitir Caso
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onUpdateStatus(
                          selectedCase.id,
                          "PENDIENTE_DOCUMENTOS",
                          "Ventanilla de Subsanación"
                        )
                      }
                      className="py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                    >
                      <AlertCircle className="w-3.5 h-3.5" />
                      Pedir Subsanación
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onUpdateStatus(
                          selectedCase.id,
                          "REVISION_JURIDICA",
                          "Dirección Jurídica CAM UEES"
                        )
                      }
                      className="py-2 px-3 rounded-xl bg-[#002B5B] hover:bg-[#001B3A] text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      Revisión Jurídica
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onUpdateStatus(
                          selectedCase.id,
                          "DERIVADO_ORDINARIA",
                          "Archivo / Orientación Judicial"
                        )
                      }
                      className="py-2 px-3 rounded-xl border border-[#C8102E] text-[#C8102E] hover:bg-red-50 font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      No Transigible
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
