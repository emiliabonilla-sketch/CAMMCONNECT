"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Download,
  FileCheck2,
  FileText,
  Printer,
  Receipt,
  Send,
} from "lucide-react";
import {
  FeeCalculationResult,
  PersonType,
  TriageResult,
} from "@/lib/types";
import { formatUsd } from "@/lib/feeCalculator";

export interface PartyFormData {
  applicantName: string;
  applicantIdOrRuc: string;
  legalRepName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantAddress: string;
  counterpartyName: string;
  counterpartyIdOrRuc: string;
  counterpartyNotification: string;
}

interface DocumentGeneratorProps {
  personType: PersonType;
  caseDescription: string;
  arbitrationClause: string;
  triageResult: TriageResult | null;
  feeResult: FeeCalculationResult;
  partyData: PartyFormData;
  setPartyData: (data: PartyFormData) => void;
  onSubmitToSecretary: () => string; // returns generated case code
  onGoToSecretary: () => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function downloadWordDoc(filename: string, title: string, bodyHtml: string) {
  const fullHtml = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: "Calibri", "Arial", sans-serif; font-size: 11pt; color: #1e293b; line-height: 1.5; margin: 2cm; }
    h1, h2, h3 { color: #002B5B; }
    .header-bar { border-bottom: 3px solid #C8102E; padding-bottom: 10px; margin-bottom: 18px; }
    .subtitle { color: #C8102E; font-weight: bold; font-size: 9.5pt; letter-spacing: 0.5px; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; margin: 14px 0; }
    th { background-color: #002B5B; color: #ffffff; text-align: left; padding: 8px; font-size: 10pt; }
    td { border: 1px solid #cbd5e1; padding: 8px; font-size: 10pt; }
    .total-row td { font-weight: bold; background-color: #f1f5f9; color: #002B5B; }
    .signature-box { margin-top: 42px; }
  </style>
</head>
<body>
  ${bodyHtml}
</body>
</html>`;

  const blob = new Blob(["\ufeff", fullHtml], {
    type: "application/msword;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function DocumentGenerator({
  personType,
  caseDescription,
  arbitrationClause,
  triageResult,
  feeResult,
  partyData,
  setPartyData,
  onSubmitToSecretary,
  onGoToSecretary,
}: DocumentGeneratorProps) {
  const [activeDoc, setActiveDoc] = useState<"SOLICITUD" | "PROFORMA">(
    "SOLICITUD"
  );
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  const todayFormatted = new Intl.DateTimeFormat("es-EC", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const proformaNumber = "PF-CAM-2026-0894";
  const mechanismLabel =
    feeResult.mechanism === "MEDIACION" ? "MEDIACIÓN" : "ARBITRAJE EN DERECHO";
  const claimLabel =
    feeResult.claimType === "DETERMINADA"
      ? `${formatUsd(feeResult.claimAmount)} USD (Cuantía Determinada)`
      : "Cuantía Indeterminada";

  const checkedDocs =
    triageResult?.requiredDocuments.filter((d) => d.checked) ?? [];
  const allDocs = triageResult?.requiredDocuments ?? [];

  const handleField = (field: keyof PartyFormData, value: string) => {
    setPartyData({ ...partyData, [field]: value });
  };

  const handleDownloadSolicitud = () => {
    const docsHtml =
      allDocs.length > 0
        ? `<ul>${allDocs
            .map(
              (d) =>
                `<li>${d.checked ? "[ADJUNTADO]" : "[PENDIENTE]"} ${escapeHtml(
                  d.label
                )}</li>`
            )
            .join("")}</ul>`
        : "<p>Cédula de ciudadanía / RUC, nombramiento (si aplica) y soportes contractuales.</p>";

    const bodyHtml = `
      <div class="header-bar">
        <div class="subtitle">Centro de Arbitraje y Mediación · Universidad Espíritu Santo (CAM UEES)</div>
        <h2>SOLICITUD FORMAL DE ${mechanismLabel}</h2>
      </div>
      <p><strong>Samborondón, ${escapeHtml(todayFormatted)}</strong></p>
      <p><strong>SEÑOR DIRECTOR DEL CENTRO DE ARBITRAJE Y MEDIACIÓN DE LA UNIVERSIDAD ESPÍRITU SANTO (CAM UEES)</strong><br/>Presente.-</p>
      <p>
        <strong>${escapeHtml(partyData.applicantName || "[NOMBRE / RAZÓN SOCIAL DEL SOLICITANTE]")}</strong>,
        portador(a) de ${personType === "JURIDICA" ? "RUC" : "Cédula de Ciudadanía"} Nro.
        <strong>${escapeHtml(partyData.applicantIdOrRuc || "[NÚMERO DE IDENTIFICACIÓN]")}</strong>${
      personType === "JURIDICA" && partyData.legalRepName
        ? `, debidamente representado(a) por ${escapeHtml(partyData.legalRepName)}`
        : ""
    }, con domicilio en ${escapeHtml(
      partyData.applicantAddress || "Guayaquil / Samborondón, Ecuador"
    )}, correo electrónico <strong>${escapeHtml(
      partyData.applicantEmail || "correo@ejemplo.ec"
    )}</strong> y teléfono <strong>${escapeHtml(
      partyData.applicantPhone || "0990000000"
    )}</strong>, ante usted respetuosamente comparezco y presento la siguiente solicitud de <strong>${mechanismLabel}</strong>:
      </p>
      <h3>I. DATOS DE LA PARTE INVITADA / DEMANDADA</h3>
      <p>
        <strong>Nombre / Razón Social:</strong> ${escapeHtml(
          partyData.counterpartyName || "[NOMBRE DE LA CONTRAPARTE]"
        )}<br/>
        <strong>RUC / Cédula:</strong> ${escapeHtml(
          partyData.counterpartyIdOrRuc || "[POR VERIFICAR]"
        )}<br/>
        <strong>Dirección / Correo de Notificación:</strong> ${escapeHtml(
          partyData.counterpartyNotification || "[DIRECCIÓN / CORREO DE NOTIFICACIÓN]"
        )}
      </p>
      <h3>II. ANTECEDENTES Y FUNDAMENTOS DE HECHO</h3>
      <p>${escapeHtml(
        caseDescription ||
          "Se detallan los hechos de la controversia contractual / patrimonial sometida al conocimiento del CAM UEES."
      )}</p>
      <h3>III. CONVENIO ARBITRAL / FUNDAMENTOS DE DERECHO</h3>
      <p>
        Fundamento mi petición en el artículo 190 de la Constitución de la República del Ecuador y en los artículos 1, ${
          feeResult.mechanism === "ARBITRAJE" ? "4, 5, 6 y 38" : "43, 44 y 47"
        } de la Ley de Arbitraje y Mediación (LAM), así como en el Reglamento General del CAM UEES.
      </p>
      ${
        arbitrationClause
          ? `<p><strong>Cláusula invocada:</strong> <em>"${escapeHtml(
              arbitrationClause
            )}"</em></p>`
          : ""
      }
      <h3>IV. PRETENSIÓN CONCRETA Y CUANTÍA</h3>
      <p>
        Solicito se dé el trámite correspondiente de <strong>${mechanismLabel}</strong>${
      feeResult.mechanism === "ARBITRAJE"
        ? ` ante ${
            feeResult.arbitratorCount === 3
              ? "un Tribunal Arbitral conformado por tres (3) árbitros"
              : "un Árbitro Único"
          }`
        : ""
    } a fin de resolver la controversia descrita.<br/>
        <strong>Cuantía de la solicitud:</strong> ${escapeHtml(claimLabel)}.<br/>
        <strong>Valor total proformado (inc. 15% IVA):</strong> ${escapeHtml(
          formatUsd(feeResult.totalWithIva)
        )} USD.
      </p>
      <h3>V. DOCUMENTOS ADJUNTOS (CHECKLIST DE TRIAJE)</h3>
      ${docsHtml}
      <h3>VI. AUTORIZACIONES Y NOTIFICACIONES</h3>
      <p>Recibiré notificaciones en el correo electrónico ${escapeHtml(
        partyData.applicantEmail || "correo@ejemplo.ec"
      )} y casillero electrónico institucional del CAM UEES.</p>
      <div class="signature-box">
        <p>Atentamente,</p>
        <br/><br/>
        <p>_____________________________________________<br/>
        <strong>${escapeHtml(
          partyData.legalRepName ||
            partyData.applicantName ||
            "FIRMA DEL SOLICITANTE"
        )}</strong><br/>
        ${personType === "JURIDICA" ? "Representante Legal · " : ""}CI/RUC: ${escapeHtml(
      partyData.applicantIdOrRuc || "_____________"
    )}</p>
      </div>`;

    downloadWordDoc(
      `Solicitud_${feeResult.mechanism}_CAM_UEES.doc`,
      "Solicitud Formal CAM UEES",
      bodyHtml
    );
  };

  const handleDownloadProforma = () => {
    const rowsHtml = feeResult.lineItems
      .map(
        (item) =>
          `<tr>
            <td><strong>${escapeHtml(item.label)}</strong><br/><small>${escapeHtml(
              item.detail
            )}</small></td>
            <td style="text-align:right;">${escapeHtml(formatUsd(item.amount))}</td>
          </tr>`
      )
      .join("");

    const scheduleHtml = feeResult.paymentSchedule
      .map(
        (s) =>
          `<tr>
            <td>${escapeHtml(s.stage)}</td>
            <td style="text-align:center;">${s.percentage}%</td>
            <td style="text-align:right;">${escapeHtml(formatUsd(s.amount))}</td>
          </tr>`
      )
      .join("");

    const bodyHtml = `
      <div class="header-bar">
        <div class="subtitle">Universidad Espíritu Santo · Centro de Arbitraje y Mediación (CAM UEES)</div>
        <h2>PROFORMA OFICIAL DE LIQUIDACIÓN DE COSTOS · ${proformaNumber}</h2>
      </div>
      <p><strong>Fecha de emisión:</strong> ${escapeHtml(todayFormatted)} &nbsp;|&nbsp; <strong>Sede:</strong> Km 2.5 Av. Samborondón / Av. 9 de Octubre y Machala, Guayaquil</p>
      <table>
        <tr>
          <td><strong>Solicitante:</strong> ${escapeHtml(
            partyData.applicantName || "[Por completar]"
          )}</td>
          <td><strong>CI / RUC:</strong> ${escapeHtml(
            partyData.applicantIdOrRuc || "[Por completar]"
          )}</td>
        </tr>
        <tr>
          <td><strong>Servicio:</strong> ${mechanismLabel}</td>
          <td><strong>Cuantía:</strong> ${escapeHtml(claimLabel)}</td>
        </tr>
      </table>
      <h3>Detalle de Tasas Administrativas y Honorarios</h3>
      <table>
        <thead>
          <tr>
            <th>Concepto</th>
            <th style="text-align:right;">Valor (USD)</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
          <tr>
            <td><strong>Subtotal gravable</strong></td>
            <td style="text-align:right;"><strong>${escapeHtml(
              formatUsd(feeResult.subtotal)
            )}</strong></td>
          </tr>
          <tr>
            <td>IVA Ecuador (15%)</td>
            <td style="text-align:right;">${escapeHtml(
              formatUsd(feeResult.ivaAmount)
            )}</td>
          </tr>
          <tr class="total-row">
            <td>TOTAL GENERAL PROFORMADO (USD)</td>
            <td style="text-align:right;">${escapeHtml(
              formatUsd(feeResult.totalWithIva)
            )}</td>
          </tr>
        </tbody>
      </table>
      <h3>Cronograma Referencial de Consignaciones</h3>
      <table>
        <thead>
          <tr>
            <th>Etapa Procesal</th>
            <th style="text-align:center;">%</th>
            <th style="text-align:right;">Valor con IVA</th>
          </tr>
        </thead>
        <tbody>
          ${scheduleHtml}
        </tbody>
      </table>
      <p><small>Nota: Documento proforma referencial generado por CAM UEES Connect. Validez: 15 días calendario. La liquidación definitiva será ratificada por la Secretaría General del CAM UEES al momento del ingreso formal.</small></p>`;

    downloadWordDoc(
      `Proforma_CAM_UEES_${proformaNumber}.doc`,
      "Proforma de Costos CAM UEES",
      bodyHtml
    );
  };

  const handleSubmitCase = () => {
    const code = onSubmitToSecretary();
    setSubmittedCode(code);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Panel Izquierdo: Datos para llenar Solicitud y Proforma */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden no-print">
        <div className="bg-[#002B5B] px-6 py-4 text-white">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-blue-200">
            Paso 3 · Documentación Lista para Ingreso
          </span>
          <h2 className="text-lg font-bold mt-0.5 flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#C8102E] bg-white rounded-full p-0.5" />
            Generador de Solicitud y Proforma
          </h2>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-xs text-slate-600">
            Complete los datos de las partes para generar automáticamente el
            borrador formal dirigido al Director del CAM UEES y su proforma de
            pago.
          </p>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#002B5B]">
              1. Datos del Solicitante ({personType === "JURIDICA" ? "Empresa" : "Persona Natural"})
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nombre Completo o Razón Social
              </label>
              <input
                type="text"
                value={partyData.applicantName}
                onChange={(e) => handleField("applicantName", e.target.value)}
                placeholder="Ej: Comercializadora Pacífico S.A."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5B]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {personType === "JURIDICA" ? "RUC" : "Cédula / Pasaporte"}
                </label>
                <input
                  type="text"
                  value={partyData.applicantIdOrRuc}
                  onChange={(e) =>
                    handleField("applicantIdOrRuc", e.target.value)
                  }
                  placeholder="0990000000001"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Teléfono / WhatsApp
                </label>
                <input
                  type="text"
                  value={partyData.applicantPhone}
                  onChange={(e) =>
                    handleField("applicantPhone", e.target.value)
                  }
                  placeholder="0991234567"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5B]"
                />
              </div>
            </div>

            {personType === "JURIDICA" && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre del Representante Legal
                </label>
                <input
                  type="text"
                  value={partyData.legalRepName}
                  onChange={(e) => handleField("legalRepName", e.target.value)}
                  placeholder="Ej: Ing. Juan Pablo Torres"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5B]"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Correo de Notificaciones
                </label>
                <input
                  type="email"
                  value={partyData.applicantEmail}
                  onChange={(e) =>
                    handleField("applicantEmail", e.target.value)
                  }
                  placeholder="legal@empresa.ec"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Dirección / Ciudad
                </label>
                <input
                  type="text"
                  value={partyData.applicantAddress}
                  onChange={(e) =>
                    handleField("applicantAddress", e.target.value)
                  }
                  placeholder="Av. Samborondón Km 2.5"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5B]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#002B5B]">
              2. Datos de la Contraparte
            </h3>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nombre o Razón Social de la Contraparte
              </label>
              <input
                type="text"
                value={partyData.counterpartyName}
                onChange={(e) =>
                  handleField("counterpartyName", e.target.value)
                }
                placeholder="Ej: Constructora Costanera Cía. Ltda."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5B]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  RUC / Cédula Contraparte
                </label>
                <input
                  type="text"
                  value={partyData.counterpartyIdOrRuc}
                  onChange={(e) =>
                    handleField("counterpartyIdOrRuc", e.target.value)
                  }
                  placeholder="0991112223001"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5B]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Lugar / Correo de Citación
                </label>
                <input
                  type="text"
                  value={partyData.counterpartyNotification}
                  onChange={(e) =>
                    handleField("counterpartyNotification", e.target.value)
                  }
                  placeholder="Av. 9 de Octubre y Machala"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#002B5B]"
                />
              </div>
            </div>
          </div>

          {/* Botón para enviar a Vista Secretario CAM */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <button
              type="button"
              onClick={handleSubmitCase}
              className="w-full py-3 px-4 rounded-xl bg-[#C8102E] hover:bg-[#A00C24] text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <Send className="w-4 h-4" />
              Enviar Expediente Pre-Filtrado al Secretario CAM
            </button>

            {submittedCode && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  Caso registrado en bandeja con código: {submittedCode}
                </div>
                <button
                  type="button"
                  onClick={onGoToSecretary}
                  className="text-xs font-bold text-[#002B5B] underline hover:text-[#C8102E] cursor-pointer"
                >
                  Ver caso ahora en la pestaña &quot;Vista Secretario CAM&quot; →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Panel Derecho: Vista Previa Oficial y Descarga */}
      <div className="lg:col-span-7 space-y-4">
        {/* Barra de pestañas y acciones de descarga */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveDoc("SOLICITUD")}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeDoc === "SOLICITUD"
                  ? "bg-[#002B5B] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <FileCheck2 className="w-4 h-4" />
              Solicitud Formal al Director
            </button>
            <button
              type="button"
              onClick={() => setActiveDoc("PROFORMA")}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeDoc === "PROFORMA"
                  ? "bg-[#002B5B] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <Receipt className="w-4 h-4" />
              Proforma de Pago CAM UEES
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={
                activeDoc === "SOLICITUD"
                  ? handleDownloadSolicitud
                  : handleDownloadProforma
              }
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              Descargar Word (.doc)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir / PDF
            </button>
          </div>
        </div>

        {/* Documento Oficial Imprimible */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 sm:p-10 print-only-container">
          {/* Membrete institucional UEES */}
          <div className="border-b-2 border-[#C8102E] pb-4 mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#C8102E]">
                Universidad Espíritu Santo · Ecuador
              </p>
              <h3 className="text-lg font-extrabold text-[#002B5B]">
                Centro de Arbitraje y Mediación (CAM UEES)
              </h3>
            </div>
            <div className="text-right text-[11px] text-slate-500">
              <p>Km 2.5 Av. Samborondón · Guayaquil</p>
              <p>Fecha: {todayFormatted}</p>
            </div>
          </div>

          {activeDoc === "SOLICITUD" ? (
            <div className="font-legal text-sm text-slate-800 space-y-4 leading-relaxed">
              <div className="text-center mb-6">
                <p className="font-sans text-xs font-bold uppercase tracking-wider text-slate-500">
                  Borrador de Petición Inicial
                </p>
                <h4 className="font-sans text-base font-extrabold text-[#002B5B] mt-1">
                  SOLICITUD FORMAL DE {mechanismLabel}
                </h4>
              </div>

              <p className="font-bold text-[#002B5B]">
                SEÑOR DIRECTOR DEL CENTRO DE ARBITRAJE Y MEDIACIÓN DE LA
                UNIVERSIDAD ESPÍRITU SANTO (CAM UEES)
                <br />
                Presente.-
              </p>

              <p>
                <strong>
                  {partyData.applicantName ||
                    "[NOMBRE COMPLETO / RAZÓN SOCIAL DEL SOLICITANTE]"}
                </strong>
                , con{" "}
                {personType === "JURIDICA" ? "RUC" : "Cédula de Ciudadanía"}{" "}
                Nro.{" "}
                <strong>
                  {partyData.applicantIdOrRuc || "[NÚMERO DE IDENTIFICACIÓN]"}
                </strong>
                {personType === "JURIDICA" && partyData.legalRepName
                  ? `, legalmente representada por ${partyData.legalRepName}`
                  : ""}
                , domiciliado en{" "}
                {partyData.applicantAddress || "Guayaquil / Samborondón"}, con
                correo electrónico{" "}
                <strong>
                  {partyData.applicantEmail || "notificaciones@ejemplo.ec"}
                </strong>{" "}
                y teléfono{" "}
                <strong>{partyData.applicantPhone || "0990000000"}</strong>,
                ante usted atentamente comparezco y solicito el inicio de un
                proceso de <strong>{mechanismLabel}</strong>:
              </p>

              <div>
                <h5 className="font-sans text-xs font-bold uppercase tracking-wider text-[#002B5B] mb-1">
                  1. Parte Invitada / Demandada
                </h5>
                <p>
                  <strong>Nombre / Razón Social:</strong>{" "}
                  {partyData.counterpartyName || "[NOMBRE DE LA CONTRAPARTE]"}{" "}
                  · <strong>RUC/CI:</strong>{" "}
                  {partyData.counterpartyIdOrRuc || "[Por verificar]"}
                  <br />
                  <strong>Dirección / Correo de citación:</strong>{" "}
                  {partyData.counterpartyNotification ||
                    "[Dirección o correo electrónico de la contraparte]"}
                </p>
              </div>

              <div>
                <h5 className="font-sans text-xs font-bold uppercase tracking-wider text-[#002B5B] mb-1">
                  2. Relación de Hechos y Controversia
                </h5>
                <p className="whitespace-pre-line">
                  {caseDescription ||
                    "[Describa aquí los hechos relevantes del conflicto en el Paso 1 de Triaje Legal.]"}
                </p>
              </div>

              <div>
                <h5 className="font-sans text-xs font-bold uppercase tracking-wider text-[#002B5B] mb-1">
                  3. Fundamentos Jurídicos y Cláusula
                </h5>
                <p>
                  Amparo esta petición en el artículo 190 de la Constitución de
                  la República del Ecuador, y en la Ley de Arbitraje y Mediación
                  (Arts. 1,{" "}
                  {feeResult.mechanism === "ARBITRAJE"
                    ? "4, 5, 6 y 38"
                    : "43, 44 y 47"}
                  ) y el Reglamento General del CAM UEES.
                </p>
                {arbitrationClause && (
                  <p className="mt-2 p-3 bg-slate-50 border-l-4 border-[#002B5B] italic text-xs">
                    &quot;{arbitrationClause}&quot;
                  </p>
                )}
              </div>

              <div>
                <h5 className="font-sans text-xs font-bold uppercase tracking-wider text-[#002B5B] mb-1">
                  4. Petición Concreta y Cuantía
                </h5>
                <p>
                  Solicito se admita a trámite la presente petición de{" "}
                  <strong>{mechanismLabel}</strong>
                  {feeResult.mechanism === "ARBITRAJE"
                    ? ` con la designación de ${
                        feeResult.arbitratorCount === 3
                          ? "un Tribunal de 3 Árbitros"
                          : "un Árbitro Único"
                      }`
                    : ""}
                  . La cuantía se fija en <strong>{claimLabel}</strong>, con un
                  presupuesto referencial proformado de{" "}
                  <strong>{formatUsd(feeResult.totalWithIva)} USD</strong>{" "}
                  (incluido 15% IVA).
                </p>
              </div>

              <div>
                <h5 className="font-sans text-xs font-bold uppercase tracking-wider text-[#002B5B] mb-1">
                  5. Documentos de Respaldo ({checkedDocs.length} de{" "}
                  {allDocs.length} verificados)
                </h5>
                {allDocs.length > 0 ? (
                  <ul className="list-disc pl-5 text-xs space-y-1">
                    {allDocs.map((d) => (
                      <li key={d.id}>
                        <span className="font-sans font-semibold">
                          [{d.checked ? "Adjunto" : "Por adjuntar"}]
                        </span>{" "}
                        {d.label}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-600">
                    Cédula/RUC, nombramiento (si es persona jurídica), contrato y
                    comprobante de tasa inicial.
                  </p>
                )}
              </div>

              <div className="pt-8">
                <p>Atentamente,</p>
                <div className="mt-10 pt-2 border-t border-slate-400 w-72 text-xs">
                  <p className="font-bold text-[#002B5B]">
                    {partyData.legalRepName ||
                      partyData.applicantName ||
                      "FIRMA DEL SOLICITANTE"}
                  </p>
                  <p>
                    CI/RUC: {partyData.applicantIdOrRuc || "______________"}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* PROFORMA DE PAGO */
            <div className="space-y-5 text-sm text-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Proforma Oficial de Costos
                  </span>
                  <h4 className="text-lg font-extrabold text-[#002B5B]">
                    Nro. {proformaNumber}
                  </h4>
                </div>
                <div className="text-right text-xs">
                  <p>
                    <strong>Mecanismo:</strong> {mechanismLabel}
                  </p>
                  <p>
                    <strong>Cuantía:</strong> {claimLabel}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border border-slate-200 rounded-xl p-4">
                <div>
                  <span className="text-slate-500 block">Solicitante:</span>
                  <strong className="text-slate-900">
                    {partyData.applicantName || "[Por completar]"}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">RUC / Cédula:</span>
                  <strong className="text-slate-900">
                    {partyData.applicantIdOrRuc || "[Por completar]"}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Correo:</span>
                  <strong className="text-slate-900">
                    {partyData.applicantEmail || "[Por completar]"}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Vigencia:</span>
                  <strong className="text-slate-900">
                    15 días calendario desde emisión
                  </strong>
                </div>
              </div>

              {/* Tabla proforma */}
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#002B5B] text-white text-xs">
                      <th className="py-2.5 px-4 font-bold">
                        Rubro / Concepto
                      </th>
                      <th className="py-2.5 px-4 font-bold text-right">
                        Valor (USD)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-xs">
                    {feeResult.lineItems.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900">
                            {item.label}
                          </p>
                          <p className="text-slate-500">{item.detail}</p>
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-slate-900">
                          {formatUsd(item.amount)}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50">
                      <td className="py-2.5 px-4 font-semibold text-slate-700">
                        Subtotal (Tasas + Honorarios)
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold">
                        {formatUsd(feeResult.subtotal)}
                      </td>
                    </tr>
                    <tr className="bg-slate-50">
                      <td className="py-2.5 px-4 font-semibold text-slate-700">
                        IVA Ecuador (15%)
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold">
                        {formatUsd(feeResult.ivaAmount)}
                      </td>
                    </tr>
                    <tr className="bg-[#002B5B]/10">
                      <td className="py-3 px-4 font-extrabold text-[#002B5B] text-sm">
                        TOTAL PROFORMADO (USD)
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-[#002B5B] text-base">
                        {formatUsd(feeResult.totalWithIva)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Etapas de pago */}
              <div>
                <h5 className="text-xs font-bold uppercase tracking-wider text-[#002B5B] mb-2">
                  Desglose de Pago por Etapas Procesales
                </h5>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {feeResult.paymentSchedule.map((st, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                    >
                      <p className="font-semibold text-slate-700">{st.stage}</p>
                      <p className="font-extrabold text-[#002B5B] mt-1">
                        {formatUsd(st.amount)} ({st.percentage}%)
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
                <strong>Instrucciones de Recepción CAM UEES:</strong> Campus
                Samborondón (Edificio de Postgrado / CAM UEES, Km 2.5 Av.
                Samborondón) o Sede Guayaquil (Av. 9 de Octubre y Machala).
                Presentar Solicitud firmada, anexos del checklist y comprobante
                de tasa inicial para apertura de expediente.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
