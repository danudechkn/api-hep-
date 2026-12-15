import {
  formatBangkokIsoTime,
  formatHn9,
  formatSex,
  HBV_LAB_ORDER_ITEM_IDS,
  HBV_LAB_RESULT_SUBITEM_IDS,
  HCV_LAB_ORDER_ITEM_IDS,
  HCV_LAB_RESULT_SUBITEM_IDS,
} from "@/helpers/hep.helper";
import {
  classifyImagingModality,
  mapPatientRight,
  parseNumericLabValue,
  parseViralLoadValue,
  round2,
  trimOrNull,
} from "@/utils/hep-format.util";

const DEFAULT_HOSPITAL_CODE = process.env.HOSP_CODE || "10664";
const DEFAULT_HOSPITAL_NAME = process.env.HOSP_NAME || "โรงพยาบาลพระปกเกล้า";
const MAX_IMAGING_PER_TYPE = 20;
const MAX_IMAGING_REPORT_CHARS = 4000;

const HGB_SUBITEM_IDS = new Set([33510108, 35000508]);
const HCT_SUBITEM_IDS = new Set([33510109, 35000509, 335301]);
const WBC_SUBITEM_IDS = new Set([33510101, 35000501]);
const PLT_SUBITEM_IDS = new Set([33510114, 35000514]);
const BUN_ITEM_IDS = new Set([332101, 350014]);
const CREATININE_SUBITEM_IDS = new Set([332102, 33210201, 350015, 35001501]);
const ALBUMIN_ITEM_IDS = new Set([332109]);
const TOTAL_BILIRUBIN_ITEM_IDS = new Set([332110]);
const DIRECT_BILIRUBIN_ITEM_IDS = new Set([332111]);
const AST_ITEM_IDS = new Set([332113]);
const ALT_ITEM_IDS = new Set([332114]);
const AFP_ITEM_IDS = new Set([337106]);
const AFP_SUBITEM_IDS = new Set([337106, 33960103, 33970703]);
const HIV_SUBITEM_IDS = new Set([33712402]);
const HBEAG_SUBITEM_IDS = new Set([33712101]);
const HCV_SCREEN_SUBITEM_IDS = new Set<number>(HCV_LAB_RESULT_SUBITEM_IDS);
const HBV_SCREEN_SUBITEM_IDS = new Set<number>(HBV_LAB_RESULT_SUBITEM_IDS);
const HCV_VL_ITEM_IDS = new Set<number>(HCV_LAB_ORDER_ITEM_IDS);
const HBV_VL_ITEM_IDS = new Set<number>(HBV_LAB_ORDER_ITEM_IDS);

export const isValidThaiCitizenId = (raw: string): boolean =>
  /^\d{13}$/.test(raw.trim());

const normalizePolarity = (val: string | null | undefined): HisCenterLabPolarity | null => {
  const normalized = (val ?? "").trim().toLowerCase();
  if (!normalized) return null;
  if (/positive|reactive|\+/i.test(normalized) && !/non-?reactive|negative/i.test(normalized)) {
    return "POSITIVE";
  }
  if (/negative|non-?reactive|not\s*detected/i.test(normalized)) {
    return "NEGATIVE";
  }
  return null;
};

const toNumericLab = (
  row: HisCenterLabRawRow | undefined,
  defaultUnit: string,
): HisCenterNumericLabItem | null => {
  if (!row || !row.reported_at) return null;
  const value = parseNumericLabValue(row.valuecode);
  if (value === null) return null;
  return {
    code: String(row.subitemid || row.itemid),
    value,
    unit: trimOrNull(row.unitresult) ?? defaultUnit,
    reference_range: trimOrNull(row.normalvalue),
    reported_at: row.reported_at,
  };
};

const toQualitativeLab = (
  row: HisCenterLabRawRow | undefined,
): HisCenterQualitativeLabItem | null => {
  if (!row || !row.reported_at) return null;
  const result = normalizePolarity(row.valuecode);
  if (!result) return null;
  return {
    code: String(row.subitemid || row.itemid),
    result,
    reported_at: row.reported_at,
  };
};

const toViralLab = (
  row: HisCenterLabRawRow | undefined,
): HisCenterViralConfirmationLab | null => {
  if (!row || !row.reported_at) return null;
  const parsed = parseViralLoadValue(row.valuecode);
  if (parsed.numeric === null) return null;
  return {
    code: String(row.itemid),
    method: trimOrNull(row.itemname) ?? "Viral Load",
    value: parsed.numeric,
    unit: trimOrNull(row.unitresult) ?? "IU/mL",
    reported_at: row.reported_at,
  };
};

const extractLatestVitals = (
  vitals: HisCenterVitalRawRow[],
): { weight: HisCenterMeasurement | null; height: HisCenterMeasurement | null } => {
  let weight: HisCenterMeasurement | null = null;
  let height: HisCenterMeasurement | null = null;
  for (const row of vitals) {
    const w = row.weight !== null ? Number(row.weight) : null;
    const h = row.height !== null ? Number(row.height) : null;
    if (!weight && w !== null && Number.isFinite(w) && w > 0) {
      weight = { value: round2(w), unit: "kg", measured_at: row.measured_at };
    }
    if (!height && h !== null && Number.isFinite(h) && h > 0) {
      height = { value: round2(h), unit: "cm", measured_at: row.measured_at };
    }
    if (weight && height) break;
  }
  return { weight, height };
};

const buildCitizenAddress = (general: HisCenterGeneralRawRow): HisCenterAddress | null => {
  if (!general.house && !general.province_name && !general.postcode) return null;
  return {
    house_no: trimOrNull(general.house),
    moo: trimOrNull(general.moo),
    soi: trimOrNull(general.soy),
    yaek: null,
    road: trimOrNull(general.road),
    building: null,
    room_no: null,
    floor: null,
    village: null,
    subdistrict: trimOrNull(general.tambon_name),
    district: trimOrNull(general.amphur_name),
    province: trimOrNull(general.province_name),
    postal_code: trimOrNull(general.postcode),
    area_code: trimOrNull(general.tambon),
  };
};

const buildEmergencyContact = (
  general: HisCenterGeneralRawRow,
): HisCenterEmergencyContact | null => {
  const contactName = [
    trimOrNull(general.contact_prename),
    trimOrNull(general.contact_firstname),
    trimOrNull(general.contact_lastname),
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

  if (!contactName && !general.contact_phone) return null;
  return {
    name: contactName || null,
    relation: trimOrNull(general.contact_relation),
    phone: trimOrNull(general.contact_phone),
  };
};

const buildImagingReports = (
  imaging: HisCenterImagingRawRow[],
): {
  ultrasound: HisCenterImagingReport[];
  ctScan: HisCenterImagingReport[];
  mri: HisCenterImagingReport[];
} => {
  const ultrasound: HisCenterImagingReport[] = [];
  const ctScan: HisCenterImagingReport[] = [];
  const mri: HisCenterImagingReport[] = [];

  for (const img of imaging) {
    if (!img.examined_at) continue;
    const proc = trimOrNull(img.procedure_name) ?? "";
    const body = [img.report_text, img.conclusion].filter(Boolean).join("\n").trim();
    if (!/(abdomen|liver|hepat|fibro|elastograph)/i.test(`${proc} ${body}`)) continue;

    const modality = classifyImagingModality(proc, body);
    if (!modality) continue;

    const entry: HisCenterImagingReport = {
      examined_at: img.examined_at,
      report: (body || proc).slice(0, MAX_IMAGING_REPORT_CHARS),
    };
    if (modality === "ultrasound" && ultrasound.length < MAX_IMAGING_PER_TYPE) ultrasound.push(entry);
    else if (modality === "ct_scan" && ctScan.length < MAX_IMAGING_PER_TYPE) ctScan.push(entry);
    else if (modality === "mri" && mri.length < MAX_IMAGING_PER_TYPE) mri.push(entry);
  }
  return { ultrasound, ctScan, mri };
};

const categorizeDiagnoses = (diagnoses: HisCenterDiagRawRow[]) => {
  const hivDiagnoses: HisCenterDiagnosisRecord[] = [];
  const extrahepaticDiagnoses: HisCenterDiagnosisRecord[] = [];
  const cirrhosisOrHccDiagnoses: HisCenterDiagnosisRecord[] = [];

  for (const row of diagnoses) {
    const record: HisCenterDiagnosisRecord = {
      icd10: row.icdcode,
      name: row.icddesc ?? row.icdcode,
      diagnosed_at: row.diagnosed_at,
    };
    if (/^B2[0-4]/.test(row.icdcode) || row.icdcode === "Z21") hivDiagnoses.push(record);
    if (/^N0[0-8]/.test(row.icdcode) || /^M3[0-1]/.test(row.icdcode)) {
      extrahepaticDiagnoses.push(record);
    }
    if (row.icdcode.startsWith("K74") || row.icdcode.startsWith("C22")) {
      cirrhosisOrHccDiagnoses.push(record);
    }
  }
  return { hivDiagnoses, extrahepaticDiagnoses, cirrhosisOrHccDiagnoses };
};

const buildHisCenterLabs = (
  labs: HisCenterLabRawRow[],
  hbsagQual: HisCenterQualitativeLabItem | null,
  antiHcvQual: HisCenterQualitativeLabItem | null,
): HisCenterPatient["labs"] => {
  const findNumRow = (pred: (r: HisCenterLabRawRow) => boolean) =>
    labs.find((r) => pred(r) && parseNumericLabValue(r.valuecode) !== null);

  const hbeagRow = labs.find((r) => HBEAG_SUBITEM_IDS.has(r.subitemid));
  const antiHivRow = labs.find((r) => HIV_SUBITEM_IDS.has(r.subitemid));
  const hcvVlRow = labs.find(
    (r) =>
      HCV_VL_ITEM_IDS.has(r.itemid) &&
      (r.subitemid === r.itemid || r.subitemid === 33959600 || r.subitemid === 33960000),
  );
  const hbvVlRow = labs.find(
    (r) => HBV_VL_ITEM_IDS.has(r.itemid) && (r.subitemid === r.itemid || r.subitemid === 33959500),
  );

  return {
    cbc: {
      hemoglobin: toNumericLab(findNumRow((r) => HGB_SUBITEM_IDS.has(r.subitemid)), "g/dL"),
      hematocrit: toNumericLab(
        findNumRow((r) => HCT_SUBITEM_IDS.has(r.subitemid) || HCT_SUBITEM_IDS.has(r.itemid)),
        "%",
      ),
      wbc: toNumericLab(findNumRow((r) => WBC_SUBITEM_IDS.has(r.subitemid)), "10^3/uL"),
      platelets: toNumericLab(findNumRow((r) => PLT_SUBITEM_IDS.has(r.subitemid)), "10^3/uL"),
      inr: null,
    },
    chemistry: {
      bun: toNumericLab(findNumRow((r) => BUN_ITEM_IDS.has(r.itemid)), "mg/dL"),
      creatinine: toNumericLab(findNumRow((r) => CREATININE_SUBITEM_IDS.has(r.subitemid)), "mg/dL"),
    },
    liver: {
      ast: toNumericLab(findNumRow((r) => AST_ITEM_IDS.has(r.itemid)), "U/L"),
      alt: toNumericLab(findNumRow((r) => ALT_ITEM_IDS.has(r.itemid)), "U/L"),
      total_bilirubin: toNumericLab(
        findNumRow((r) => TOTAL_BILIRUBIN_ITEM_IDS.has(r.itemid)),
        "mg/dL",
      ),
      direct_bilirubin: toNumericLab(
        findNumRow((r) => DIRECT_BILIRUBIN_ITEM_IDS.has(r.itemid)),
        "mg/dL",
      ),
      albumin: toNumericLab(findNumRow((r) => ALBUMIN_ITEM_IDS.has(r.itemid)), "g/dL"),
      alkaline_phosphatase: null,
      afp: toNumericLab(
        findNumRow((r) => AFP_ITEM_IDS.has(r.itemid) || AFP_SUBITEM_IDS.has(r.subitemid)),
        "ng/mL",
      ),
    },
    hepatitis_c: {
      anti_hcv: antiHcvQual,
      confirmation: toViralLab(hcvVlRow),
    },
    hepatitis_b: {
      hbsag: hbsagQual,
      hbv_dna: toViralLab(hbvVlRow),
      hbeag: toQualitativeLab(hbeagRow),
    },
    hiv: {
      anti_hiv: toQualitativeLab(antiHivRow),
    },
  };
};

export const assembleHisCenterPatient = (input: {
  general: HisCenterGeneralRawRow;
  vitals: HisCenterVitalRawRow[];
  diagnoses: HisCenterDiagRawRow[];
  labs: HisCenterLabRawRow[];
  imaging: HisCenterImagingRawRow[];
  drugs: HisCenterDrugRawRow[];
}): HisCenterPatient => {
  const { general, vitals, diagnoses, labs, imaging, drugs } = input;
  const sexNum = general.sex !== null && general.sex !== undefined ? Number(general.sex) : null;
  const rightInfo = mapPatientRight(general.nhso_maininscl, general.coverage_name);
  const { weight, height } = extractLatestVitals(vitals);
  const { ultrasound, ctScan, mri } = buildImagingReports(imaging);
  const { hivDiagnoses, extrahepaticDiagnoses, cirrhosisOrHccDiagnoses } =
    categorizeDiagnoses(diagnoses);

  const hbsagQual = toQualitativeLab(labs.find((r) => HBV_SCREEN_SUBITEM_IDS.has(r.subitemid)));
  const antiHcvQual = toQualitativeLab(labs.find((r) => HCV_SCREEN_SUBITEM_IDS.has(r.subitemid)));

  const timestamps = [
    ...vitals.map((v) => v.measured_at),
    ...diagnoses.map((d) => d.diagnosed_at),
    ...labs.map((l) => l.reported_at),
    ...imaging.map((i) => i.examined_at),
    ...drugs.map((d) => d.prescribed_at),
  ]
    .filter((t): t is string => Boolean(t))
    .sort();

  return {
    citizen_id: trimOrNull(general.citizencardno) ?? "",
    hn: formatHn9(general.hn),
    hospital: { code: DEFAULT_HOSPITAL_CODE, name: DEFAULT_HOSPITAL_NAME },
    updated_at: timestamps[timestamps.length - 1] ?? formatBangkokIsoTime(),
    profile: {
      title: trimOrNull(general.prename),
      first_name: trimOrNull(general.firstname),
      middle_name: null,
      last_name: trimOrNull(general.lastname),
      date_of_birth: general.date_of_birth ?? null,
      gender: formatSex(sexNum),
      weight,
      height,
      mobile_phone: trimOrNull(general.phone),
      citizen_address: buildCitizenAddress(general),
      contact_address: null,
      emergency_contact: buildEmergencyContact(general),
      right: rightInfo.patient_right
        ? { code: trimOrNull(general.nhso_maininscl), name: rightInfo.patient_right }
        : null,
    },
    screening: {
      hbsag: hbsagQual ? { result: hbsagQual.result, tested_at: hbsagQual.reported_at } : null,
      anti_hcv: antiHcvQual
        ? { result: antiHcvQual.result, tested_at: antiHcvQual.reported_at }
        : null,
    },
    history: {
      hiv_diagnoses: hivDiagnoses,
      extrahepatic_diagnoses: extrahepaticDiagnoses,
      family_history_liver: null,
      immunosuppressive_medications: drugs
        .filter((d) => d.prescribed_at)
        .map((d) => ({
          code: String(d.itemid),
          name: trimOrNull(d.itemname) ?? String(d.itemid),
          prescribed_at: d.prescribed_at!,
        })),
    },
    labs: buildHisCenterLabs(labs, hbsagQual, antiHcvQual),
    imaging: {
      fibroscan: { te_kpa: null, cap_dbm: null, examined_at: null },
      ultrasound,
      ct_scan: ctScan,
      mri,
      cirrhosis_or_hcc_diagnoses: cirrhosisOrHccDiagnoses,
    },
  };
};
