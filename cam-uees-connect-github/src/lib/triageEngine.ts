import {
  ChecklistDocument,
  ClauseValidity,
  MechanismType,
  PersonType,
  SubmittedCase,
  TriageResult,
  ViabilityStatus,
} from "./types";

export const CAM_UEES_MODEL_CLAUSE = `CLÁUSULA ESCALONADA MODELO CAM UEES: "Las partes acuerdan que toda controversia o diferencia derivada de este contrato, su ejecución, interpretación o terminación, será sometida en primer término a Mediación en el Centro de Arbitraje y Mediación de la Universidad Espíritu Santo (CAM UEES). Si no se alcanzare un acuerdo total en el plazo de quince (15) días hábiles desde la primera sesión, la controversia no resuelta será sometida a decisión definitiva de un Tribunal de Arbitraje en Derecho administrado por el CAM UEES, conforme a la Ley de Arbitraje y Mediación del Ecuador y al Reglamento del Centro."`;

export interface SampleScenario {
  id: string;
  label: string;
  badge: string;
  personType: PersonType;
  caseDescription: string;
  arbitrationClause: string;
}

export const SAMPLE_CASES: SampleScenario[] = [
  {
    id: "comercial-clausula-valida",
    label: "Incumplimiento Mercantil (Cláusula Válida)",
    badge: "Arbitraje / Viable",
    personType: "JURIDICA",
    caseDescription:
      "Nuestra empresa proveedora de equipos industriales entregó maquinaria agrícola en Samborondón por un valor contractual de $85,000 USD según facturas y actas de entrega-recepción suscritas en enero. El comprador ha pagado únicamente $25,000 y mantiene un saldo vencido de $60,000 desde hace 4 meses alegando supuestas fallas técnicas no reportadas dentro de los 15 días de garantía.",
    arbitrationClause:
      "CLÁUSULA DÉCIMA CUARTA.- Toda controversia que surja de la interpretación, ejecución o incumplimiento del presente contrato se resolverá mediante Arbitraje en Derecho administrado por el Centro de Arbitraje y Mediación de la Universidad Espíritu Santo (CAM UEES), en la ciudad de Samborondón, con sujeción a la Ley de Arbitraje y Mediación.",
  },
  {
    id: "arrendamiento-sin-clausula",
    label: "Arrendamiento Comercial (Sin Cláusula)",
    badge: "Mediación / Viable",
    personType: "NATURAL",
    caseDescription:
      "Soy propietario de un local comercial en el norte de Guayaquil arrendado a una franquicia de cafetería. Me adeudan $14,500 por cinco meses de cánones vencidos y alícuotas, pero queremos llegar a un plan de pagos estructurado y entrega ordenada del inmueble sin ir a un juicio largo de inquilinato. El contrato no tiene cláusula arbitral.",
    arbitrationClause: "",
  },
  {
    id: "clausula-patologica",
    label: "Obra Civil (Cláusula Ambigua / Patológica)",
    badge: "Observaciones",
    personType: "JURIDICA",
    caseDescription:
      "Somos una constructora que ejecutó trabajos adicionales de cimentación en Daule por $120,000 USD. El contratante reconoce parcialmente la obra pero se niega a liquidar la planilla final de cierre.",
    arbitrationClause:
      "CLÁUSULA DE CONFLICTOS: Cualquier desacuerdo será resuelto amigablemente o ante los jueces competentes o un centro de arbitraje de la ciudad, a elección de cualquiera de las partes.",
  },
  {
    id: "no-transigible-penal",
    label: "Materia Penal / Alimentos (No Transigible)",
    badge: "Justicia Ordinaria",
    personType: "NATURAL",
    caseDescription:
      "Necesito iniciar un trámite para fijación de pensión alimenticia de mis dos hijos menores de edad y además denunciar una presunta falsificación de firma y estafa cometida por un ex socio.",
    arbitrationClause: "",
  },
];

export function buildDocumentChecklist(
  personType: PersonType,
  mechanism: MechanismType,
  hasClause: boolean
): ChecklistDocument[] {
  const docs: ChecklistDocument[] = [
    {
      id: "doc-cedula",
      label:
        personType === "JURIDICA"
          ? "Cédula de ciudadanía / Pasaporte del Representante Legal"
          : "Cédula de ciudadanía o Pasaporte vigente del solicitante",
      description:
        "Copia legible a color vigente (requerida para validación de identidad en Secretaría).",
      required: true,
      checked: false,
      category: "identidad",
    },
  ];

  if (personType === "JURIDICA") {
    docs.push(
      {
        id: "doc-ruc",
        label: "Certificado de RUC actualizado de la compañía",
        description:
          "Emitido por el SRI verificando razón social, actividad económica y estado activo.",
        required: true,
        checked: false,
        category: "identidad",
      },
      {
        id: "doc-nombramiento",
        label: "Nombramiento vigente del Representante Legal",
        description:
          "Inscrito en el Registro Mercantil (o Registro de la Propiedad correspondiente) que acredite capacidad para transigir o comprometer en árbitros (Art. 4 LAM).",
        required: true,
        checked: false,
        category: "legal",
      }
    );
  }

  if (mechanism !== "JUSTICIA_ORDINARIA") {
    docs.push({
      id: "doc-contrato",
      label: hasClause
        ? "Contrato principal y Cláusula Arbitral / Convenio Arbitral"
        : "Contrato base, acuerdo previo o solicitud de invitación a Mediación",
      description: hasClause
        ? "Instrumento escrito donde consta el convenio arbitral conforme al Art. 5 y 6 de la Ley de Arbitraje y Mediación."
        : "Documento que respalde la relación jurídica; en Mediación no es indispensable cláusula previa (Art. 43 LAM).",
      required: mechanism === "ARBITRAJE",
      checked: false,
      category: "legal",
    });

    docs.push(
      {
        id: "doc-pruebas",
        label: "Pruebas documentales de respaldo (facturas, actas, liquidaciones)",
        description:
          "Evidencia que sustente los hechos y la cuantía reclamada (contratos modificatorios, correos, certificaciones).",
        required: true,
        checked: false,
        category: "probatorio",
      },
      {
        id: "doc-tasa",
        label: "Comprobante de pago de tasa inicial CAM UEES",
        description:
          mechanism === "MEDIACION"
            ? "Pago de tasa de presentación ($50.00 + 15% IVA) a favor de la Universidad Espíritu Santo."
            : "Consignación inicial de presentación de demanda arbitral + 15% IVA.",
        required: true,
        checked: false,
        category: "financiero",
      },
      {
        id: "doc-procuracion",
        label: "Autorización a abogado / Poder especial (si aplica)",
        description:
          mechanism === "ARBITRAJE"
            ? "En arbitraje se requiere patrocinio de abogado en libre ejercicio (credencial del Foro de Abogados)."
            : "Opcional en Mediación; obligatorio si comparece mediante procurador judicial con facultad para transigir.",
        required: mechanism === "ARBITRAJE",
        checked: false,
        category: "legal",
      }
    );
  } else {
    docs.push({
      id: "doc-ordinaria-denuncia",
      label: "Respaldos para patrocinio ante Unidad Judicial / Fiscalía",
      description:
        "Documentación pertinente para presentar demanda ante la Función Judicial o denuncia penal ante Fiscalía General del Estado.",
      required: true,
      checked: false,
      category: "legal",
    });
  }

  return docs;
}

function extractApproxAmount(text: string): number | null {
  const cleaned = text.replace(/,/g, "");
  const match = cleaned.match(/(?:\$|usd\s*)(\d+(?:\.\d{1,2})?)/i);
  if (match && match[1]) {
    const num = Number(match[1]);
    if (!Number.isNaN(num) && num > 0) return num;
  }
  const matchSuffix = cleaned.match(/(\d+(?:\.\d{1,2})?)\s*(?:dólares|dolares|usd)/i);
  if (matchSuffix && matchSuffix[1]) {
    const num = Number(matchSuffix[1]);
    if (!Number.isNaN(num) && num > 0) return num;
  }
  return null;
}

export function runSimulatedTriage(params: {
  caseDescription: string;
  arbitrationClause: string;
  personType: PersonType;
}): TriageResult {
  const { caseDescription, arbitrationClause, personType } = params;
  const text = `${caseDescription} ${arbitrationClause}`.toLowerCase();
  const clauseText = arbitrationClause.trim();
  const clauseLower = clauseText.toLowerCase();
  const estimatedAmount = extractApproxAmount(caseDescription);

  // 1. Detectar materias NO transigibles según Art. 1 y 43 LAM / Art. 190 Constitución Ecuador
  const nonArbitrableKeywords = [
    "penal",
    "estafa",
    "falsificación",
    "falsificacion",
    "delito",
    "fiscalía",
    "fiscalia",
    "prisión",
    "prision",
    "alimentos",
    "pensión alimenticia",
    "pension alimenticia",
    "patria potestad",
    "divorcio contencioso",
    "violencia intrafamiliar",
    "tributario",
    "impuesto",
    "sri",
    "estado civil",
  ];
  const matchedNonArbitrable = nonArbitrableKeywords.filter((kw) =>
    text.includes(kw)
  );

  if (matchedNonArbitrable.length > 0) {
    const isAlimentos =
      text.includes("alimentos") || text.includes("patria potestad");
    const isPenal =
      text.includes("penal") ||
      text.includes("estafa") ||
      text.includes("falsific") ||
      text.includes("delito");

    return {
      source: "mock",
      modelUsed: "Motor Jurídico Simulado CAM UEES (LAM Ecuador)",
      viability: "NO_TRANSIGIBLE",
      viabilityScore: 18,
      viabilitySummary:
        "El conflicto descrito involucra materias de orden público o derechos irrenunciables que NO son legalmente transigibles ni susceptibles de arbitraje conforme al Art. 1 de la Ley de Arbitraje y Mediación (LAM) y el Art. 190 de la Constitución del Ecuador.",
      legalBasis: [
        "Art. 190 Constitución de la República del Ecuador (reconoce medios alternativos únicamente en materias en las que por su naturaleza se pueda transigir).",
        "Art. 1 y Art. 43 Ley de Arbitraje y Mediación (LAM): solo pueden someterse controversias susceptibles de transacción.",
        isPenal
          ? "Código Orgánico Integral Penal (COIP): la acción penal pública por delitos como estafa o falsificación corresponde a la Fiscalía General del Estado."
          : "Código Orgánico de la Niñez y Adolescencia / COGEP: el derecho a alimentos es irrenunciable e intransigible en cuanto a su núcleo esencial (aunque ciertos acuerdos de pago pueden mediarse en centros especializados de la Función Judicial, no es materia arbitral).",
      ],
      recommendedMechanism: "JUSTICIA_ORDINARIA",
      alternativeMechanism: isAlimentos ? "MEDIACION" : undefined,
      mechanismRationale: isPenal
        ? "Al existir imputación de presuntos delitos penales, el CAM UEES carece de competencia objetiva. Debe acudirse a la Fiscalía General del Estado o a las Unidades Judiciales competentes."
        : "Por tratarse de derechos irrenunciables o de orden público, el caso debe tramitarse ante la Función Judicial (Juez de Familia / Unidad Judicial competente).",
      clauseValidity: clauseText ? "PATOLOGICA" : "NO_PROPORCIONADA",
      clauseAnalysis: clauseText
        ? "Incluso existiendo una cláusula en el texto, un convenio arbitral es ineficaz respecto a materias no transigibles por falta de arbitrabilidad objetiva (Art. 1 LAM)."
        : "No se adjuntó cláusula arbitral; sin embargo, la restricción nace de la naturaleza no transigible de la materia.",
      mediationEvaluation: {
        status: "NO_MEDIABLE",
        badgeLabel: "NO MEDIABLE (Derivar a Justicia Ordinaria)",
        transigibleAnalysis: isPenal
          ? "La controversia involucra hechos de naturaleza penal pública (delitos como estafa o falsificación), los cuales NO son materia transigible conforme al Art. 190 de la Constitución y el Art. 43 de la Ley de Arbitraje y Mediación (LAM). Deben conocerse ante la Fiscalía General del Estado."
          : "El derecho a alimentos y las cuestiones vinculadas a patria potestad o estado civil son irrenunciables en su núcleo esencial conforme al Art. 190 de la Constitución y el Art. 43 LAM, por lo que no procede su admisión ordinaria en el CAM UEES y deben derivarse a la Unidad Judicial de Familia competente.",
        noClauseRequiredNote:
          "Aclaración legal: Aunque la Mediación en Ecuador NO requiere cláusula previa en contrato alguno (Art. 43 LAM), sí exige indispensablemente que la materia sea legalmente transigible, requisito que no se cumple en este caso.",
        proceduralEffects: isAlimentos
          ? "Nota orientativa: Para fijación o rebaja puntual de pensiones alimenticias únicamente tienen competencia las oficinas de mediación de la Función Judicial; la acción penal o contenciosa sigue la vía ordinaria."
          : "Al no ser materia transigible, cualquier acta suscrita sobre estos hechos carecería de eficacia jurídica. Se orienta derivación inmediata a Justicia Ordinaria / Fiscalía.",
        legalBasis: [
          "Art. 190 Constitución del Ecuador: limita los medios alternativos a materias en las que por su naturaleza se pueda transigir.",
          "Art. 43 Ley de Arbitraje y Mediación (LAM): procedencia exclusiva sobre conflictos transigibles.",
          isPenal
            ? "COIP / Fiscalía General del Estado: indisponibilidad de la acción penal pública."
            : "Código Orgánico de la Niñez y Adolescencia: carácter irrenunciable e intransigible del derecho alimentario.",
        ],
      },
      arbitrationEvaluation: {
        status: "NO_ARBITRABLE",
        badgeLabel: "NO ARBITRABLE (Materia no transigible)",
        isMatterArbitrable: false,
        matterArbitrabilityAnalysis: isPenal
          ? "Filtro (a) RECHAZADO — Materia NO arbitrable: Los delitos penales son de orden público e indisponibles, quedando expresamente excluidos de transacción y arbitraje por el Art. 1 LAM y el Art. 190 de la Constitución."
          : "Filtro (a) RECHAZADO — Materia NO arbitrable: Los derechos de familia irrenunciables (alimentos, patria potestad, estado civil) carecen de arbitrabilidad objetiva según el Art. 1 LAM y el Art. 190 de la Constitución.",
        hasValidAgreement: false,
        agreementAnalysis: clauseText
          ? "Filtro (b) RECHAZADO — Convenio ineficaz (Arts. 1 y 5–7 LAM): Aunque se ingresó un texto de cláusula, todo convenio arbitral sobre una materia no transigible es jurídicamente ineficaz y produciría nulidad absoluta del laudo (Art. 31 LAM)."
          : "Filtro (b) RECHAZADO — Sin convenio arbitral (Arts. 5–7 LAM): No existe cláusula arbitral escrita, y aunque las partes quisieran suscribir un convenio posterior (Art. 6 LAM), la prohibición objetiva de la materia impide someterla a arbitraje.",
        legalBasis: [
          "Art. 1 LAM: solo pueden someterse a arbitraje las controversias susceptibles de transacción.",
          "Arts. 5 al 7 LAM: requisitos de existencia, validez y eficacia del convenio arbitral.",
          "Art. 31 LAM: nulidad de laudo recaído sobre asuntos no sujetos a arbitraje.",
        ],
      },
      estimatedAmountUsd: estimatedAmount,
      matterCategory: isPenal
        ? "Materia Penal / Orden Público (No Arbitrable)"
        : "Derecho de Familia / Irrenunciable",
      riskFlags: [
        "Falta de arbitrabilidad objetiva (Art. 1 LAM).",
        "Riesgo de nulidad absoluta del laudo (Art. 31 LAM) o rechazo liminar de la solicitud.",
        ...(isAlimentos
          ? [
              "Nota: Para fijación o rebaja puntual de pensiones alimenticias existen oficinas de mediación de la Función Judicial.",
            ]
          : []),
      ],
      requiredDocuments: buildDocumentChecklist(
        personType,
        "JUSTICIA_ORDINARIA",
        Boolean(clauseText)
      ),
      nextStepSummary:
        "No ingrese tasa en el CAM UEES. Derive el expediente a patrocinio judicial ordinario o Fiscalía según corresponda.",
    };
  }

  // 2. Analizar validez de la cláusula arbitral si fue ingresada
  let clauseValidity: ClauseValidity = "NO_PROPORCIONADA";
  let clauseAnalysis =
    "No se proporcionó una cláusula arbitral. Para acudir a Arbitraje en el CAM UEES sería necesario suscribir un Convenio Arbitral posterior de mutuo acuerdo (Art. 5 y 6 LAM). En cambio, la Mediación NO requiere cláusula previa (Art. 43 LAM) y puede iniciarse mediante solicitud directa.";

  const mentionsArbitration =
    clauseLower.includes("arbitra") || clauseLower.includes("laudo");
  const mentionsCamOrCenter =
    clauseLower.includes("uees") ||
    clauseLower.includes("espíritu santo") ||
    clauseLower.includes("espiritu santo") ||
    clauseLower.includes("cam");
  const hasPathologyIndicators =
    clauseLower.includes("o ante los jueces") ||
    clauseLower.includes("o un centro") ||
    clauseLower.includes("a elección de") ||
    clauseLower.includes("a eleccion de") ||
    clauseLower.includes("amigablemente o");

  if (clauseText.length > 15) {
    if (hasPathologyIndicators || !mentionsCamOrCenter) {
      clauseValidity = "PATOLOGICA";
      clauseAnalysis = hasPathologyIndicators
        ? "Cláusula patológica o híbrida detectada: combina jurisdicción ordinaria ('jueces competentes') con arbitraje indeterminado ('un centro de arbitraje... a elección'). Esto puede generar excepciones previas de incompetencia (Art. 7 y 8 LAM). Se recomienda invocar primero Mediación en el CAM UEES o suscribir un Convenio Arbitral aclaratorio."
        : "La cláusula refiere a arbitraje pero no designa expresamente al Centro de Arbitraje y Mediación UEES (CAM UEES). Conforme al Art. 5 LAM, puede subsanarse mediante acuerdo expreso de las partes o iniciarse una Mediación voluntaria en el CAM UEES.";
    } else if (mentionsArbitration && mentionsCamOrCenter) {
      clauseValidity = "VALIDA";
      clauseAnalysis =
        "Cláusula arbitral VÁLIDA y ejecutable. Designa inequívocamente la voluntad de someter la controversia a arbitraje administrado por el CAM UEES conforme a los Arts. 5 y 6 de la Ley de Arbitraje y Mediación del Ecuador, produciendo efecto positivo (competencia del Tribunal) y negativo (exclusión de la justicia ordinaria, Art. 7 LAM).";
    } else {
      clauseValidity = "PATOLOGICA";
      clauseAnalysis =
        "La redacción de la cláusula es incompleta o ambigua respecto al tipo de mecanismo (derecho vs. equidad) o al centro administrador. Se sugiere aclaración mediante convenio complementario.";
    }
  }

  // 3. Determinar mecanismo recomendado (Mediación vs Arbitraje)
  const descLower = caseDescription
    .toLowerCase()
    .replace(/ley de arbitraje y mediaci[oó]n/g, "");
  const prefersMediation =
    clauseValidity === "NO_PROPORCIONADA" ||
    descLower.includes("plan de pagos") ||
    descLower.includes("acuerdo") ||
    descLower.includes("amigable") ||
    descLower.includes("mediac") ||
    (estimatedAmount !== null &&
      estimatedAmount < 20000 &&
      clauseValidity !== "VALIDA");

  const recommendedMechanism: MechanismType =
    clauseValidity === "VALIDA" && !prefersMediation
      ? "ARBITRAJE"
      : clauseValidity === "VALIDA" && prefersMediation
      ? "MEDIACION"
      : clauseValidity === "PATOLOGICA"
      ? "MEDIACION"
      : "MEDIACION";

  const alternativeMechanism: MechanismType =
    recommendedMechanism === "ARBITRAJE" ? "MEDIACION" : "ARBITRAJE";

  const viability: ViabilityStatus =
    clauseValidity === "PATOLOGICA" ? "VIABLE_CON_OBSERVACIONES" : "VIABLE";

  const viabilityScore =
    clauseValidity === "VALIDA"
      ? 95
      : clauseValidity === "NO_PROPORCIONADA"
      ? 86
      : 74;

  const matterCategory = text.includes("arrend")
    ? "Inquilinato / Arrendamiento Comercial"
    : text.includes("obra") || text.includes("construc") || text.includes("ciment")
    ? "Construcción e Infraestructura"
    : text.includes("societ") || text.includes("accion") || text.includes("socio")
    ? "Derecho Societario / Corporativo"
    : "Contratación Civil y Mercantil";

  const riskFlags: string[] = [];
  if (clauseValidity === "PATOLOGICA") {
    riskFlags.push(
      "Cláusula arbitral ambigua: la contraparte podría alegar falta de designación expresa del CAM UEES."
    );
  }
  if (clauseValidity === "NO_PROPORCIONADA") {
    riskFlags.push(
      "Sin cláusula arbitral previa: el Arbitraje requiere aceptación posterior escrita; la Mediación puede convocarse de inmediato."
    );
  }
  if (personType === "JURIDICA") {
    riskFlags.push(
      "Verificar que el nombramiento del representante legal esté inscrito y vigente con facultad para transigir (Art. 4 LAM)."
    );
  }
  if (!estimatedAmount) {
    riskFlags.push(
      "No se detectó cuantía numérica exacta en el relato; defina si es cuantía determinada o indeterminada en el Simulador."
    );
  }

  return {
    source: "mock",
    modelUsed: "Motor Jurídico Simulado CAM UEES (LAM Ecuador)",
    viability,
    viabilityScore,
    viabilitySummary:
      viability === "VIABLE"
        ? "Caso plenamente viable y legalmente transigible conforme al Art. 1 y Art. 43 de la Ley de Arbitraje y Mediación del Ecuador. Se trata de derechos patrimoniales disponibles de naturaleza civil/mercantil."
        : "Caso transigible en cuanto al fondo patrimonial, pero presenta observaciones formales en el convenio arbitral que conviene abordar antes de presentar demanda arbitral.",
    legalBasis: [
      "Art. 190 de la Constitución del Ecuador: reconoce el arbitraje, la mediación y otros procedimientos alternativos para la solución de conflictos.",
      "Art. 1 y 4 de la Ley de Arbitraje y Mediación (LAM): capacidad para transigir en controversias susceptibles de transacción.",
      clauseValidity === "VALIDA"
        ? "Art. 5, 6 y 7 LAM: validez del convenio arbitral escrito y exclusión de la jurisdicción ordinaria."
        : "Art. 43 y 47 LAM: procedencia de la Mediación voluntaria y fuerza de sentencia ejecutoriada del Acta de Mediación.",
    ],
    recommendedMechanism,
    alternativeMechanism,
    mechanismRationale:
      recommendedMechanism === "ARBITRAJE"
        ? "Existe una cláusula arbitral válida a favor del CAM UEES y el conflicto involucra una controversia contractual técnica/patrimonial ideal para resolverse mediante Laudo Arbitral definitivo (inapelable, Art. 30 LAM). Asimismo, puede intentarse una Mediación previa para ahorro de costos."
        : clauseValidity === "PATOLOGICA"
        ? "Ante una cláusula ambigua, la vía más rápida y libre de incidencias de competencia es iniciar una Mediación en el CAM UEES (Art. 43 LAM) y, de no lograrse acuerdo, suscribir un Convenio Arbitral específico."
        : "Al no existir cláusula arbitral previa (o existir disposición a acuerdo/plan de pagos), la Mediación en el CAM UEES permite resolver en 15 a 45 días con Acta de Mediación que tiene efecto de sentencia ejecutoriada y cosa juzgada (Art. 47 LAM).",
    clauseValidity,
    clauseAnalysis,
    suggestedModelClause:
      clauseValidity !== "VALIDA" ? CAM_UEES_MODEL_CLAUSE : undefined,
    mediationEvaluation: {
      status: "MEDIABLE",
      badgeLabel: "MEDIABLE (Aceptado en CAM UEES)",
      transigibleAnalysis: `La controversia (${matterCategory}) recae sobre derechos patrimoniales disponibles de carácter civil/mercantil, por lo que es plenamente transigible conforme al Art. 190 de la Constitución del Ecuador y el Art. 43 de la Ley de Arbitraje y Mediación (LAM).`,
      noClauseRequiredNote:
        clauseValidity === "VALIDA"
          ? "Regla clave LAM (Art. 43): La Mediación NO requiere cláusula previa en el contrato. Incluso existiendo cláusula arbitral a favor del CAM UEES, las partes pueden solicitar o acudir voluntariamente a Mediación para resolver la disputa en menor tiempo y costo."
          : "Regla clave LAM (Art. 43): La Mediación NO requiere cláusula previa ni convenio escrito previo en el contrato. Basta la solicitud directa de una de las partes ante el CAM UEES para invitar formalmente a la contraparte a una audiencia confidencial.",
      proceduralEffects:
        "El Acta de Mediación con acuerdo total o parcial tiene efecto de sentencia ejecutoriada y cosa juzgada, ejecutándose del mismo modo que las sentencias de última instancia (Art. 47 LAM).",
      legalBasis: [
        "Art. 190 Constitución de la República del Ecuador: reconoce la mediación como medio alternativo válido para materias transigibles.",
        "Art. 43 LAM: la mediación procede por solicitud directa o convenio, sin exigir cláusula contractual previa.",
        "Art. 47 LAM: el Acta de Mediación tiene fuerza de sentencia ejecutoriada y cosa juzgada.",
      ],
    },
    arbitrationEvaluation: {
      status:
        clauseValidity === "VALIDA"
          ? "PROCEDE_ARBITRAJE"
          : "NO_PROCEDE_ARBITRAJE",
      badgeLabel:
        clauseValidity === "VALIDA"
          ? "PROCEDE ARBITRAJE"
          : "NO PROCEDE ARBITRAJE (Falta cláusula o cláusula patológica)",
      isMatterArbitrable: true,
      matterArbitrabilityAnalysis: `Filtro (a) APROBADO — Materia Arbitrable (Art. 1 LAM): El conflicto (${matterCategory}) versa sobre derechos patrimoniales libremente disponibles y susceptibles de transacción conforme al Art. 190 de la Constitución y el Art. 1 de la LAM.`,
      hasValidAgreement: clauseValidity === "VALIDA",
      agreementAnalysis:
        clauseValidity === "VALIDA"
          ? "Filtro (b) APROBADO — Convenio Arbitral Válido (Arts. 5 al 7 LAM): Consta por escrito la voluntad inequívoca de las partes de someter sus controversias a arbitraje administrado por el CAM UEES. Produce efecto positivo (competencia del Tribunal) y efecto negativo (excluye a la Función Judicial, Art. 7 LAM)."
          : clauseValidity === "PATOLOGICA"
            ? "Filtro (b) RECHAZADO — Cláusula Patológica o Ambigua (Arts. 5 al 7 LAM): La cláusula aportada mezcla la jurisdicción ordinaria con arbitraje indeterminado o no designa inequívocamente al CAM UEES. Esto expone el proceso a excepciones de incompetencia (Art. 7 LAM). Para arbitrar en el CAM UEES se requiere suscribir un Convenio Arbitral aclaratorio."
            : "Filtro (b) RECHAZADO — Falta Cláusula / Convenio Arbitral (Arts. 5 al 7 LAM): El contrato o relato no contiene un convenio arbitral escrito. Dado que el arbitraje se basa estrictamente en el consentimiento expreso (Art. 5 LAM), NO procede demanda arbitral unilateral; las partes deberían firmar un Convenio Arbitral posterior (Art. 6 LAM) o iniciar directamente Mediación.",
      legalBasis: [
        "Art. 1 LAM: arbitrabilidad objetiva de controversias susceptibles de transacción.",
        "Art. 5 y 6 LAM: exigencia de convenio arbitral escrito y posibilidad de compromiso posterior.",
        "Art. 7 LAM: exclusión de la justicia ordinaria cuando existe convenio arbitral válido.",
      ],
    },
    estimatedAmountUsd: estimatedAmount,
    matterCategory,
    riskFlags,
    requiredDocuments: buildDocumentChecklist(
      personType,
      recommendedMechanism,
      Boolean(clauseText)
    ),
    nextStepSummary:
      recommendedMechanism === "ARBITRAJE"
        ? "Cotice el costo arbitral (1 o 3 árbitros) en el Simulador y genere su Solicitud formal dirigida al Director del CAM UEES."
        : "Estime el costo de Mediación en el Simulador y genere la Solicitud formal de Mediación para invitar a la contraparte.",
  };
}

export const INITIAL_SECRETARY_CASES: SubmittedCase[] = [
  {
    id: "case-1",
    code: "CAM-2026-0142",
    submittedAt: "2026-12-06 08:15",
    applicantName: "AgroIndustrial del Pacífico S.A.",
    applicantIdOrRuc: "0992847192001",
    applicantType: "JURIDICA",
    applicantEmail: "legal@agropacifico.ec",
    applicantPhone: "0994128831",
    counterpartyName: "Hacienda San Mateo Cía. Ltda.",
    counterpartyIdOrRuc: "0991103847001",
    matterCategory: "Contratación Civil y Mercantil",
    caseSummary:
      "Saldo impago por provisión y montaje de maquinaria agrícola en Samborondón según facturas y acta de entrega-recepción.",
    arbitrationClause:
      "Cláusula Décima Cuarta: Arbitraje en Derecho administrado por CAM UEES conforme LAM.",
    mechanism: "ARBITRAJE",
    claimType: "DETERMINADA",
    claimAmount: 60000,
    arbitratorCount: 1,
    totalQuotedUsd: 4370.0,
    viability: "VIABLE",
    viabilityScore: 96,
    clauseValidity: "VALIDA",
    docsCompleted: 6,
    docsTotal: 6,
    status: "ADMITIDO",
    assignedUnit: "Secretaría Arbitral - Sala 2 (Samborondón)",
    secretaryNotes:
      "Documentación completa. Cláusula válida hacia CAM UEES. Listo para sorteo de Árbitro Único.",
  },
  {
    id: "case-2",
    code: "CAM-2026-0141",
    submittedAt: "2026-12-05 16:40",
    applicantName: "Carlos Andrés Mendoza Vera",
    applicantIdOrRuc: "0918472615",
    applicantType: "NATURAL",
    applicantEmail: "cmendoza@estudiolegal.ec",
    applicantPhone: "0987654321",
    counterpartyName: "Café & Origen Ecuador S.A.S.",
    counterpartyIdOrRuc: "0993381726001",
    matterCategory: "Inquilinato / Arrendamiento Comercial",
    caseSummary:
      "Cánones vencidos de local comercial en Av. 9 de Octubre y propuesta de acuerdo de entrega y plan de pago.",
    arbitrationClause: "",
    mechanism: "MEDIACION",
    claimType: "DETERMINADA",
    claimAmount: 14500,
    arbitratorCount: 1,
    totalQuotedUsd: 667.0,
    viability: "VIABLE",
    viabilityScore: 89,
    clauseValidity: "NO_PROPORCIONADA",
    docsCompleted: 4,
    docsTotal: 4,
    status: "ADMITIDO",
    assignedUnit: "Centro de Mediación - Oficina Guayaquil",
    secretaryNotes:
      "Invitación a audiencia de mediación programada. Tasa inicial de $50 + IVA verificada.",
  },
  {
    id: "case-3",
    code: "CAM-2026-0140",
    submittedAt: "2026-12-05 11:20",
    applicantName: "Constructora DeltaCosta S.A.",
    applicantIdOrRuc: "0992104958001",
    applicantType: "JURIDICA",
    applicantEmail: "gerencia@deltacosta.com.ec",
    applicantPhone: "0998821144",
    counterpartyName: "Inmobiliaria Puerto Azul S.A.",
    counterpartyIdOrRuc: "0990847561001",
    matterCategory: "Construcción e Infraestructura",
    caseSummary:
      "Liquidación de planillas de obra adicional de cimentación en Daule. Cláusula contractual mixta/patológica.",
    arbitrationClause:
      "Cualquier desacuerdo será resuelto ante los jueces competentes o un centro de arbitraje de la ciudad.",
    mechanism: "MEDIACION",
    claimType: "DETERMINADA",
    claimAmount: 120000,
    arbitratorCount: 3,
    totalQuotedUsd: 2489.75,
    viability: "VIABLE_CON_OBSERVACIONES",
    viabilityScore: 74,
    clauseValidity: "PATOLOGICA",
    docsCompleted: 4,
    docsTotal: 6,
    status: "PENDIENTE_DOCUMENTOS",
    assignedUnit: "Revisión de Admisibilidad",
    secretaryNotes:
      "Falta adjuntar nombramiento actualizado inscrito y convenio aclaratorio si optan por arbitraje.",
  },
  {
    id: "case-4",
    code: "CAM-2026-0139",
    submittedAt: "2026-12-04 15:05",
    applicantName: "María Fernanda León Zambrano",
    applicantIdOrRuc: "0924510928",
    applicantType: "NATURAL",
    applicantEmail: "mfleon@gmail.com",
    applicantPhone: "0963214587",
    counterpartyName: "Roberto J. Castillo",
    counterpartyIdOrRuc: "0915223344",
    matterCategory: "Materia Penal / Orden Público (No Arbitrable)",
    caseSummary:
      "Reclamo sobre presunta falsificación de firma y fijación de pensión alimenticia.",
    arbitrationClause: "",
    mechanism: "JUSTICIA_ORDINARIA",
    claimType: "INDETERMINADA",
    claimAmount: 0,
    arbitratorCount: 1,
    totalQuotedUsd: 0,
    viability: "NO_TRANSIGIBLE",
    viabilityScore: 18,
    clauseValidity: "NO_PROPORCIONADA",
    docsCompleted: 1,
    docsTotal: 2,
    status: "DERIVADO_ORDINARIA",
    assignedUnit: "Filtro Automático de Triaje IA",
    secretaryNotes:
      "Filtrado antes de ingreso formal por falta de arbitrabilidad objetiva (Art. 1 LAM). Usuario orientado a Función Judicial.",
  },
];
