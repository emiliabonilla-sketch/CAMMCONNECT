import {
  ArbitratorCount,
  ClaimType,
  FeeCalculationResult,
  FeeLineItem,
} from "./types";

export const ECUADOR_IVA_RATE = 0.15;

/**
 * Calcula la tarifa progresiva de acuerdo en Mediación CAM UEES (cuantía determinada).
 */
function calculateMediationAgreementBracket(amount: number): number {
  if (amount <= 0) return 0;
  if (amount <= 5000) {
    return amount * 0.05;
  }
  if (amount <= 10000) {
    return 200 + (amount - 5000) * 0.025;
  }
  if (amount <= 50000) {
    return 250 + (amount - 10000) * 0.02;
  }
  if (amount <= 200000) {
    return 1050 + (amount - 50000) * 0.0125;
  }
  return Math.min(9500, 2925 + (amount - 200000) * 0.0075);
}

/**
 * Calcula tasa administrativa y honorario de árbitro único en Arbitraje CAM UEES
 * mediante tabla progresiva referencial por tramos de cuantía.
 */
function calculateArbitrationSingleBase(amount: number): {
  adminFee: number;
  singleArbitratorFee: number;
} {
  if (amount <= 10000) {
    return {
      adminFee: 450,
      singleArbitratorFee: 850,
    };
  }
  if (amount <= 50000) {
    const excess = amount - 10000;
    return {
      adminFee: 450 + excess * 0.015,
      singleArbitratorFee: 850 + excess * 0.028,
    };
  }
  if (amount <= 150000) {
    const excess = amount - 50000;
    return {
      adminFee: 1050 + excess * 0.01,
      singleArbitratorFee: 1970 + excess * 0.02,
    };
  }
  if (amount <= 500000) {
    const excess = amount - 150000;
    return {
      adminFee: 2050 + excess * 0.0065,
      singleArbitratorFee: 3970 + excess * 0.013,
    };
  }
  if (amount <= 1000000) {
    const excess = amount - 500000;
    return {
      adminFee: 4325 + excess * 0.004,
      singleArbitratorFee: 8520 + excess * 0.0085,
    };
  }
  const excess = amount - 1000000;
  return {
    adminFee: Math.min(18500, 6325 + excess * 0.0025),
    singleArbitratorFee: Math.min(42000, 12770 + excess * 0.0055),
  };
}

function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

export function calculateCamFees(params: {
  mechanism: "MEDIACION" | "ARBITRAJE";
  claimType: ClaimType;
  claimAmount: number;
  arbitratorCount: ArbitratorCount;
  extraMediationHours?: number;
}): FeeCalculationResult {
  const {
    mechanism,
    claimType,
    claimAmount: rawAmount,
    arbitratorCount,
    extraMediationHours = 0,
  } = params;

  const effectiveAmount =
    claimType === "DETERMINADA" ? Math.max(0, rawAmount) : 0;

  const lineItems: FeeLineItem[] = [];
  let administrativeFee = 0;
  let professionalHonorarium = 0;

  if (mechanism === "MEDIACION") {
    const filingFee = 50;
    const hearingFee = 190;
    const extraHoursFee = Math.max(0, extraMediationHours) * 35;
    const agreementBracketFee =
      claimType === "DETERMINADA"
        ? round2(calculateMediationAgreementBracket(effectiveAmount))
        : 120;

    administrativeFee = round2(filingFee + hearingFee * 0.55);
    professionalHonorarium = round2(
      hearingFee * 0.45 + extraHoursFee + agreementBracketFee
    );

    lineItems.push(
      {
        label: "Tasa de presentación de solicitud",
        detail: "Ingreso de petición inicial y apertura de expediente (no reembolsable)",
        amount: filingFee,
        taxable: true,
      },
      {
        label: "Derecho de Audiencia de Mediación (primeras 2 horas)",
        detail: "Cubre tasa administrativa de sala/plataforma y primeras 2h con mediador certificado",
        amount: hearingFee,
        taxable: true,
      }
    );

    if (extraHoursFee > 0) {
      lineItems.push({
        label: `Horas adicionales estimadas (${extraMediationHours}h x $35.00)`,
        detail: "Extensión de sesiones conjuntas o privadas según tarifario CAM UEES",
        amount: extraHoursFee,
        taxable: true,
      });
    }

    lineItems.push({
      label:
        claimType === "DETERMINADA"
          ? "Tarifa progresiva por acuerdo con cuantía determinada"
          : "Derecho complementario por acuerdo de cuantía indeterminada",
      detail:
        claimType === "DETERMINADA"
          ? "Aplicable al suscribir Acta de Mediación (incluye hasta 3 sesiones y registro)"
          : "Tarifa referencial por acta de acuerdo sin cuantía económica fijada",
      amount: agreementBracketFee,
      taxable: true,
    });
  } else {
    // ARBITRAJE
    const base =
      claimType === "DETERMINADA"
        ? calculateArbitrationSingleBase(Math.max(1000, effectiveAmount))
        : { adminFee: 950, singleArbitratorFee: 1850 };

    const filingFee = 150;
    administrativeFee = round2(filingFee + base.adminFee);
    const tribunalMultiplier = arbitratorCount === 3 ? 2.4 : 1;
    professionalHonorarium = round2(
      base.singleArbitratorFee * tribunalMultiplier
    );

    lineItems.push(
      {
        label: "Tasa de presentación de demanda arbitral",
        detail: "Calificación inicial, registro y notificación de inicio de trámite",
        amount: filingFee,
        taxable: true,
      },
      {
        label: "Gastos administrativos del Centro (CAM UEES)",
        detail:
          claimType === "DETERMINADA"
            ? "Secretaría arbitral, gestión procesal, audiencias presenciales/virtuales y custodia"
            : "Tarifa base administrativa para procesos de cuantía indeterminada",
        amount: round2(base.adminFee),
        taxable: true,
      },
      {
        label:
          arbitratorCount === 3
            ? "Honorarios del Tribunal Arbitral (3 Árbitros)"
            : "Honorarios del Árbitro Único (1 Árbitro)",
        detail:
          arbitratorCount === 3
            ? "Presidente y dos co-árbitros designados conforme lista oficial CAM UEES"
            : "Árbitro único especializado en la materia del conflicto",
        amount: professionalHonorarium,
        taxable: true,
      }
    );
  }

  const subtotal = round2(administrativeFee + professionalHonorarium);
  const ivaAmount = round2(subtotal * ECUADOR_IVA_RATE);
  const totalWithIva = round2(subtotal + ivaAmount);

  const paymentSchedule =
    mechanism === "MEDIACION"
      ? [
          {
            stage: "1. Al presentar la solicitud",
            percentage: Math.round(((50 * 1.15) / totalWithIva) * 100),
            amount: round2(50 * (1 + ECUADOR_IVA_RATE)),
          },
          {
            stage: "2. Previo a la Audiencia de Mediación",
            percentage: Math.round(((190 * 1.15) / totalWithIva) * 100),
            amount: round2(190 * (1 + ECUADOR_IVA_RATE)),
          },
          {
            stage: "3. Al suscribir Acta de Acuerdo",
            percentage: Math.max(
              0,
              100 -
                Math.round(((50 * 1.15) / totalWithIva) * 100) -
                Math.round(((190 * 1.15) / totalWithIva) * 100)
            ),
            amount: round2(
              Math.max(0, totalWithIva - 240 * (1 + ECUADOR_IVA_RATE))
            ),
          },
        ]
      : [
          {
            stage: "1. Consignación inicial con demanda (30%)",
            percentage: 30,
            amount: round2(totalWithIva * 0.3),
          },
          {
            stage: "2. Audiencia de sustanciación y competencia (35%)",
            percentage: 35,
            amount: round2(totalWithIva * 0.35),
          },
          {
            stage: "3. Etapa probatoria y previa al Laudo (35%)",
            percentage: 35,
            amount: round2(
              totalWithIva -
                round2(totalWithIva * 0.3) -
                round2(totalWithIva * 0.35)
            ),
          },
        ];

  // Comparativa con Función Judicial del Ecuador (procedimiento ordinario / ejecutivo con apelación y casación)
  const referenceClaim =
    claimType === "DETERMINADA" ? Math.max(5000, effectiveAmount) : 40000;

  const judicialMonthsMin = mechanism === "MEDIACION" ? 24 : 28;
  const judicialMonthsMax = mechanism === "MEDIACION" ? 36 : 42;
  const judicialAvgMonths = (judicialMonthsMin + judicialMonthsMax) / 2;

  const camMonthsMin = mechanism === "MEDIACION" ? 0.5 : 4;
  const camMonthsMax = mechanism === "MEDIACION" ? 1.5 : 6;
  const camAvgMonths = (camMonthsMin + camMonthsMax) / 2;

  // Costo estimado en justicia ordinaria: honorarios legales prolongados (10%-15% o mínimo $3,200),
  // peritajes, diligencias y costo financiero de inmovilización del capital (~8% anual durante demora adicional).
  const legalDefenseLitigation = Math.max(3200, Math.min(35000, referenceClaim * 0.11));
  const opportunityCost =
    referenceClaim * 0.075 * ((judicialAvgMonths - camAvgMonths) / 12);
  const estimatedJudicialCost = round2(legalDefenseLitigation + opportunityCost);

  const estimatedMoneySaved = round2(
    Math.max(850, estimatedJudicialCost - totalWithIva)
  );
  const estimatedMonthsSaved = round2(judicialAvgMonths - camAvgMonths);
  const timeReductionPercent = Math.round(
    ((judicialAvgMonths - camAvgMonths) / judicialAvgMonths) * 100
  );

  return {
    mechanism,
    claimType,
    claimAmount: effectiveAmount,
    arbitratorCount,
    lineItems,
    administrativeFee,
    professionalHonorarium,
    subtotal,
    ivaRate: ECUADOR_IVA_RATE,
    ivaAmount,
    totalWithIva,
    paymentSchedule,
    comparison: {
      camDurationMonthsMin: camMonthsMin,
      camDurationMonthsMax: camMonthsMax,
      camDurationLabel:
        mechanism === "MEDIACION" ? "15 a 45 días" : "4 a 6 meses",
      judicialDurationMonthsMin: judicialMonthsMin,
      judicialDurationMonthsMax: judicialMonthsMax,
      judicialDurationLabel:
        mechanism === "MEDIACION" ? "24 a 36 meses" : "28 a 42 meses",
      estimatedJudicialDirectAndIndirectCost: estimatedJudicialCost,
      estimatedMoneySaved,
      estimatedMonthsSaved,
      timeReductionPercent,
    },
  };
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
