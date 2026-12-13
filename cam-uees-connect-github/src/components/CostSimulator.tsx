"use client";

import React from "react";
import {
  ArrowRight,
  Calculator,
  Clock,
  DollarSign,
  Info,
  Landmark,
  Scale,
  TrendingDown,
  Users,
} from "lucide-react";
import {
  ArbitratorCount,
  ClaimType,
  FeeCalculationResult,
} from "@/lib/types";
import { formatUsd } from "@/lib/feeCalculator";

interface CostSimulatorProps {
  mechanism: "MEDIACION" | "ARBITRAJE";
  setMechanism: (m: "MEDIACION" | "ARBITRAJE") => void;
  claimType: ClaimType;
  setClaimType: (c: ClaimType) => void;
  claimAmount: number;
  setClaimAmount: (a: number) => void;
  arbitratorCount: ArbitratorCount;
  setArbitratorCount: (n: ArbitratorCount) => void;
  extraMediationHours: number;
  setExtraMediationHours: (h: number) => void;
  feeResult: FeeCalculationResult;
  onProceedToDocuments: () => void;
}

export default function CostSimulator({
  mechanism,
  setMechanism,
  claimType,
  setClaimType,
  claimAmount,
  setClaimAmount,
  arbitratorCount,
  setArbitratorCount,
  extraMediationHours,
  setExtraMediationHours,
  feeResult,
  onProceedToDocuments,
}: CostSimulatorProps) {
  const { comparison } = feeResult;
  const maxCostBar = Math.max(
    feeResult.totalWithIva,
    comparison.estimatedJudicialDirectAndIndirectCost,
    1
  );
  const camCostPct = Math.max(
    8,
    Math.round((feeResult.totalWithIva / maxCostBar) * 100)
  );
  const judicialCostPct = Math.max(
    8,
    Math.round(
      (comparison.estimatedJudicialDirectAndIndirectCost / maxCostBar) * 100
    )
  );

  const camAvgMonths =
    (comparison.camDurationMonthsMin + comparison.camDurationMonthsMax) / 2;
  const judicialAvgMonths =
    (comparison.judicialDurationMonthsMin +
      comparison.judicialDurationMonthsMax) /
    2;
  const camTimePct = Math.max(
    5,
    Math.round((camAvgMonths / judicialAvgMonths) * 100)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Panel Izquierdo: Parámetros del Cotizador */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-[#002B5B] px-6 py-4 text-white">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-200">
            Paso 2 · Transparencia Tarifaria
          </span>
          <h2 className="text-lg font-bold mt-0.5 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#C8102E] bg-white rounded-full p-0.5" />
            Simulador de Costos y Tiempos
          </h2>
        </div>

        <div className="p-6 space-y-5">
          {/* Selección de Mecanismo */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Mecanismo CAM UEES
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMechanism("MEDIACION")}
                className={`py-3 px-4 rounded-xl border text-left transition-all cursor-pointer ${
                  mechanism === "MEDIACION"
                    ? "border-[#002B5B] bg-[#002B5B] text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="block text-sm font-bold">Mediación</span>
                <span
                  className={`block text-[11px] mt-0.5 ${
                    mechanism === "MEDIACION"
                      ? "text-blue-200"
                      : "text-slate-500"
                  }`}
                >
                  Acuerdo rápido (15–45 días)
                </span>
              </button>
              <button
                type="button"
                onClick={() => setMechanism("ARBITRAJE")}
                className={`py-3 px-4 rounded-xl border text-left transition-all cursor-pointer ${
                  mechanism === "ARBITRAJE"
                    ? "border-[#002B5B] bg-[#002B5B] text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="block text-sm font-bold">Arbitraje</span>
                <span
                  className={`block text-[11px] mt-0.5 ${
                    mechanism === "ARBITRAJE"
                      ? "text-blue-200"
                      : "text-slate-500"
                  }`}
                >
                  Laudo definitivo (4–6 meses)
                </span>
              </button>
            </div>
          </div>

          {/* Tipo de Cuantía */}
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Tipo de Cuantía
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setClaimType("DETERMINADA")}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  claimType === "DETERMINADA"
                    ? "border-[#C8102E] bg-red-50 text-[#C8102E]"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                Cuantía Determinada (USD)
              </button>
              <button
                type="button"
                onClick={() => setClaimType("INDETERMINADA")}
                className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                  claimType === "INDETERMINADA"
                    ? "border-[#C8102E] bg-red-50 text-[#C8102E]"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                Cuantía Indeterminada
              </button>
            </div>
          </div>

          {/* Monto en disputa */}
          {claimType === "DETERMINADA" ? (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="claim-amount-input"
                  className="text-sm font-semibold text-slate-800"
                >
                  Monto en Disputa (USD)
                </label>
                <span className="text-sm font-extrabold text-[#002B5B]">
                  {formatUsd(claimAmount)}
                </span>
              </div>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="claim-amount-input"
                  type="number"
                  min={500}
                  max={5000000}
                  step={500}
                  value={claimAmount}
                  onChange={(e) =>
                    setClaimAmount(Math.max(0, Number(e.target.value) || 0))
                  }
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#002B5B]"
                />
              </div>
              <input
                type="range"
                min={1000}
                max={500000}
                step={1000}
                value={Math.min(500000, claimAmount)}
                onChange={(e) => setClaimAmount(Number(e.target.value))}
                className="w-full mt-3 accent-[#002B5B]"
              />
              <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                <span>$1,000</span>
                <span>$100,000</span>
                <span>$250,000</span>
                <span>$500,000+</span>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#002B5B] shrink-0 mt-0.5" />
              <span>
                En procesos de <strong>cuantía indeterminada</strong> (por
                ejemplo, declarativos o sin monto liquidado), el CAM UEES aplica
                la tarifa institucional base vigente más 15% de IVA.
              </span>
            </div>
          )}

          {/* Número de Árbitros o Horas adicionales */}
          {mechanism === "ARBITRAJE" ? (
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">
                Conformación del Tribunal Arbitral
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setArbitratorCount(1)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    arbitratorCount === 1
                      ? "border-[#002B5B] bg-blue-50/70 text-[#002B5B]"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-sm">
                    <Users className="w-4 h-4" />1 Árbitro
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Árbitro Único (más económico)
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setArbitratorCount(3)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    arbitratorCount === 3
                      ? "border-[#002B5B] bg-blue-50/70 text-[#002B5B]"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-sm">
                    <Users className="w-4 h-4" />3 Árbitros
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    Tribunal Plural (alta complejidad)
                  </p>
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold text-slate-800">
                  Horas adicionales de sesión estimadas
                </label>
                <span className="text-xs font-bold text-[#002B5B]">
                  +{extraMediationHours}h ({formatUsd(extraMediationHours * 35)})
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={6}
                step={1}
                value={extraMediationHours}
                onChange={(e) => setExtraMediationHours(Number(e.target.value))}
                className="w-full accent-[#002B5B]"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                La audiencia inicial incluye 2 horas ($190 + IVA). Cada hora o
                fracción adicional cuesta $35.00 + IVA.
              </p>
            </div>
          )}

          {/* Nota IVA Ecuador */}
          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900">
            <strong>Régimen Tributario Ecuador:</strong> Todos los rubros
            administrativos y honorarios calculan automáticamente el{" "}
            <strong>15% de IVA vigente</strong>.
          </div>
        </div>
      </div>

      {/* Panel Derecho: Desglose Financiero + Comparativa Visual */}
      <div className="lg:col-span-7 space-y-6">
        {/* Resumen Principal de Cotización */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-[#002B5B] to-[#003E80] text-white">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-200">
                Liquidación Referencial CAM UEES
              </span>
              <h3 className="text-xl font-extrabold mt-0.5">
                {mechanism === "MEDIACION"
                  ? "Proceso de Mediación"
                  : `Arbitraje (${arbitratorCount === 3 ? "Tribunal de 3 Árbitros" : "Árbitro Único"})`}
              </h3>
            </div>
            <div className="text-right">
              <span className="text-[11px] uppercase tracking-wider text-blue-200 block">
                Total Estimado (Inc. 15% IVA)
              </span>
              <span className="text-3xl font-extrabold text-white">
                {formatUsd(feeResult.totalWithIva)}
              </span>
            </div>
          </div>

          {/* Tabla de rubros */}
          <div className="p-6">
            <div className="divide-y divide-slate-100">
              {feeResult.lineItems.map((item, idx) => (
                <div
                  key={idx}
                  className="py-3 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {item.label}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{item.detail}</p>
                  </div>
                  <span className="text-sm font-bold text-slate-900 shrink-0">
                    {formatUsd(item.amount)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-200 space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal (Tasas Administrativas + Honorarios)</span>
                <span className="font-semibold text-slate-800">
                  {formatUsd(feeResult.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>IVA Ecuador (15%)</span>
                <span className="font-semibold text-slate-800">
                  {formatUsd(feeResult.ivaAmount)}
                </span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#002B5B] pt-2 border-t border-slate-100">
                <span>Total General a Liquidar</span>
                <span>{formatUsd(feeResult.totalWithIva)}</span>
              </div>
            </div>

            {/* Cronograma de Pagos */}
            <div className="mt-6">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Esquema de Consignación por Etapas (Con IVA)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {feeResult.paymentSchedule.map((step, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <span className="text-[11px] font-semibold text-slate-600 block">
                      {step.stage}
                    </span>
                    <div className="flex items-baseline justify-between mt-1">
                      <span className="text-sm font-extrabold text-[#002B5B]">
                        {formatUsd(step.amount)}
                      </span>
                      <span className="text-[11px] font-bold text-slate-500">
                        {step.percentage}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Comparativa Visual: CAM UEES vs Función Judicial */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h3 className="text-base font-bold text-[#002B5B] flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-[#C8102E]" />
                Comparativa: CAM UEES vs. Juicio en la Función Judicial
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Impacto estimado frente a un juicio ordinario/ejecutivo con
                apelación y casación en Ecuador.
              </p>
            </div>
          </div>

          {/* KPIs de Ahorro */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
              <div className="flex items-center gap-1.5 text-emerald-800 text-xs font-bold">
                <Clock className="w-4 h-4" />
                Tiempo Ahorrado
              </div>
              <p className="text-2xl font-extrabold text-emerald-900 mt-1">
                {comparison.estimatedMonthsSaved} meses
              </p>
              <p className="text-[11px] text-emerald-700 font-medium">
                {comparison.timeReductionPercent}% más rápido
              </p>
            </div>

            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
              <div className="flex items-center gap-1.5 text-[#002B5B] text-xs font-bold">
                <DollarSign className="w-4 h-4" />
                Ahorro Económico Est.
              </div>
              <p className="text-2xl font-extrabold text-[#002B5B] mt-1">
                {formatUsd(comparison.estimatedMoneySaved)}
              </p>
              <p className="text-[11px] text-slate-600 font-medium">
                En defensa prolongada y lucro cesante
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-1.5 text-slate-700 text-xs font-bold">
                <Scale className="w-4 h-4 text-[#C8102E]" />
                Firmeza Jurídica
              </div>
              <p className="text-base font-extrabold text-slate-900 mt-1.5">
                {mechanism === "MEDIACION"
                  ? "Sentencia Ejecutoriada"
                  : "Laudo Inapelable"}
              </p>
              <p className="text-[11px] text-slate-600 font-medium">
                {mechanism === "MEDIACION"
                  ? "Art. 47 Ley de Arbitraje y Mediación"
                  : "Art. 30 y 32 Ley de Arbitraje y Mediación"}
              </p>
            </div>
          </div>

          {/* Barras Visuales */}
          <div className="space-y-5">
            {/* Barra de Tiempo */}
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-2">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#002B5B]" />
                  Duración Promedio del Proceso
                </span>
              </div>
              <div className="space-y-2.5">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-bold text-[#002B5B]">
                      CAM UEES ({comparison.camDurationLabel})
                    </span>
                    <span className="font-bold text-emerald-700">
                      ~{camAvgMonths} meses
                    </span>
                  </div>
                  <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#002B5B] rounded-full transition-all duration-500"
                      style={{ width: `${camTimePct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-600 flex items-center gap-1">
                      <Landmark className="w-3.5 h-3.5 text-[#C8102E]" />
                      Función Judicial ({comparison.judicialDurationLabel})
                    </span>
                    <span className="font-bold text-[#C8102E]">
                      ~{judicialAvgMonths} meses
                    </span>
                  </div>
                  <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#C8102E]/80 rounded-full transition-all duration-500"
                      style={{ width: "100%" }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Barra de Costo Integral */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex justify-between text-xs font-bold text-slate-700 mb-2">
                <span className="flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-[#002B5B]" />
                  Costo Total Estimado (Tasas + Impacto por Demora Judicial)
                </span>
              </div>
              <div className="space-y-2.5">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-bold text-[#002B5B]">
                      Inversión Total CAM UEES (Inc. IVA 15%)
                    </span>
                    <span className="font-bold text-[#002B5B]">
                      {formatUsd(feeResult.totalWithIva)}
                    </span>
                  </div>
                  <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#002B5B] rounded-full transition-all duration-500"
                      style={{ width: `${camCostPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-600">
                      Costo Estimado en Juicio Ordinario (Defensa + Costo Financiero)
                    </span>
                    <span className="font-bold text-[#C8102E]">
                      {formatUsd(
                        comparison.estimatedJudicialDirectAndIndirectCost
                      )}
                    </span>
                  </div>
                  <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#C8102E]/80 rounded-full transition-all duration-500"
                      style={{ width: `${judicialCostPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CTA hacia Solicitud */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Valores referenciales sujetos a liquidación final por Secretaría del CAM UEES.
            </span>
            <button
              type="button"
              onClick={onProceedToDocuments}
              className="px-5 py-2.5 rounded-xl bg-[#C8102E] hover:bg-[#A00C24] text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition-all shadow-sm"
            >
              Generar Solicitud y Proforma con esta Cotización
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
