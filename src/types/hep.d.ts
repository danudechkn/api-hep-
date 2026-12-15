declare type HepDiseaseType = "hcv" | "hbv" | "all";
declare type HisCenterLabPolarity = "POSITIVE" | "NEGATIVE";

declare interface HepPatientsQuery {
  type: HepDiseaseType;
  page: number;
  limit: number;
  since?: string;
}

declare interface HepPatientRawRow {
  hn: number | string;
  prename: string | null;
  firstname: string | null;
  lastname: string | null;
  sex: number | null;
  date_of_birth: string | null;
  hcv: number | boolean;
  hbv: number | boolean;
  hcv_first_date: string | null;
  hbv_first_date: string | null;
  last_evidence_date: string | null;
  last_visit: string | null;
  death: number | boolean;
  total_count: number | string;
}

declare interface HepPatientDTO {
  hn: string;
  name: string;
  sex: "ชาย" | "หญิง" | null;
  date_of_birth: string | null;
  hcv: boolean;
  hbv: boolean;
  hcv_first_date: string | null;
  hbv_first_date: string | null;
  last_evidence_date: string | null;
  last_visit: string | null;
  death: boolean;
}

declare interface HepPatientsResult {
  data: HepPatientDTO[];
  page: number;
  limit: number;
  total: number;
  has_more: boolean;
  type: HepDiseaseType;
  since: string | null;
}

declare interface HisCenterGeneralRawRow {
  hn: number | string;
  citizencardno: string | null;
  date_of_birth: string | null;
  prename: string | null;
  firstname: string | null;
  lastname: string | null;
  sex: number | null;
  house: string | null;
  moo: string | null;
  soy: string | null;
  road: string | null;
  tambon: string | null;
  amphur: string | null;
  province: string | null;
  postcode: string | null;
  phone: string | null;
  tambon_name: string | null;
  amphur_name: string | null;
  province_name: string | null;
  contact_prename: string | null;
  contact_firstname: string | null;
  contact_lastname: string | null;
  contact_relation: number | string | null;
  contact_phone: string | null;
  coverage_code: string | null;
  coverage_name: string | null;
  pttype: string | null;
  nhso_maininscl: string | null;
}

declare interface HisCenterVitalRawRow {
  hn: number | string;
  measured_at: string | null;
  weight: number | string | null;
  height: number | string | null;
}

declare interface HisCenterDiagRawRow {
  hn: number | string;
  icdcode: string;
  icddesc: string | null;
  diagnosed_at: string | null;
}

declare interface HisCenterLabRawRow {
  hn: number | string;
  itemid: number;
  subitemid: number;
  itemname: string | null;
  valuecode: string | null;
  unitresult: string | null;
  normalvalue: string | null;
  reported_at: string | null;
}

declare interface HisCenterImagingRawRow {
  hn: number | string;
  examined_at: string | null;
  procedure_name: string | null;
  report_text: string | null;
  conclusion: string | null;
}

declare interface HisCenterDrugRawRow {
  hn: number | string;
  itemid: number;
  itemname: string | null;
  prescribed_at: string | null;
}

declare interface HisCenterMeasurement {
  value: number;
  unit: string;
  measured_at: string | null;
}

declare interface HisCenterAddress {
  house_no: string | null;
  moo: string | null;
  soi: string | null;
  yaek: string | null;
  road: string | null;
  building: string | null;
  room_no: string | null;
  floor: string | null;
  village: string | null;
  subdistrict: string | null;
  district: string | null;
  province: string | null;
  postal_code: string | null;
  area_code: string | null;
}

declare interface HisCenterEmergencyContact {
  name: string | null;
  relation: string | null;
  phone: string | null;
}

declare interface HisCenterDiagnosisRecord {
  icd10: string;
  name: string;
  diagnosed_at: string | null;
}

declare interface HisCenterNumericLabItem {
  code: string;
  value: number;
  unit: string;
  reference_range: string | null;
  reported_at: string;
}

declare interface HisCenterQualitativeLabItem {
  code: string;
  result: HisCenterLabPolarity;
  reported_at: string;
}

declare interface HisCenterViralConfirmationLab {
  code: string;
  method: string;
  value: number;
  unit: string;
  reported_at: string;
}

declare interface HisCenterImagingReport {
  examined_at: string;
  report: string;
}

declare interface HisCenterPatient {
  citizen_id: string;
  hn: string;
  hospital: {
    code: string;
    name: string;
  };
  updated_at: string;
  profile: {
    title: string | null;
    first_name: string | null;
    middle_name: string | null;
    last_name: string | null;
    date_of_birth: string | null;
    gender: "ชาย" | "หญิง" | null;
    weight: HisCenterMeasurement | null;
    height: HisCenterMeasurement | null;
    mobile_phone: string | null;
    citizen_address: HisCenterAddress | null;
    contact_address: HisCenterAddress | null;
    emergency_contact: HisCenterEmergencyContact | null;
    right: {
      code: string | null;
      name: string | null;
    } | null;
  };
  screening: {
    hbsag: {
      result: HisCenterLabPolarity;
      tested_at: string;
    } | null;
    anti_hcv: {
      result: HisCenterLabPolarity;
      tested_at: string;
    } | null;
  };
  history: {
    hiv_diagnoses: HisCenterDiagnosisRecord[];
    extrahepatic_diagnoses: HisCenterDiagnosisRecord[];
    family_history_liver: string | null;
    immunosuppressive_medications: Array<{
      code: string;
      name: string;
      prescribed_at: string;
    }>;
  };
  labs: {
    cbc: {
      hemoglobin: HisCenterNumericLabItem | null;
      hematocrit: HisCenterNumericLabItem | null;
      wbc: HisCenterNumericLabItem | null;
      platelets: HisCenterNumericLabItem | null;
      inr: HisCenterNumericLabItem | null;
    };
    chemistry: {
      bun: HisCenterNumericLabItem | null;
      creatinine: HisCenterNumericLabItem | null;
    };
    liver: {
      ast: HisCenterNumericLabItem | null;
      alt: HisCenterNumericLabItem | null;
      total_bilirubin: HisCenterNumericLabItem | null;
      direct_bilirubin: HisCenterNumericLabItem | null;
      albumin: HisCenterNumericLabItem | null;
      alkaline_phosphatase: HisCenterNumericLabItem | null;
      afp: HisCenterNumericLabItem | null;
    };
    hepatitis_c: {
      anti_hcv: HisCenterQualitativeLabItem | null;
      confirmation: HisCenterViralConfirmationLab | null;
    };
    hepatitis_b: {
      hbsag: HisCenterQualitativeLabItem | null;
      hbv_dna: HisCenterViralConfirmationLab | null;
      hbeag: HisCenterQualitativeLabItem | null;
    };
    hiv: {
      anti_hiv: HisCenterQualitativeLabItem | null;
    };
  };
  imaging: {
    fibroscan: {
      te_kpa: number | null;
      cap_dbm: number | null;
      examined_at: string | null;
    };
    ultrasound: HisCenterImagingReport[];
    ct_scan: HisCenterImagingReport[];
    mri: HisCenterImagingReport[];
    cirrhosis_or_hcc_diagnoses: HisCenterDiagnosisRecord[];
  };
}

declare interface HisCenterPatientsResponse {
  data: HisCenterPatient[];
  pagination: {
    page: number;
    page_size: number;
    total: number;
    has_more: boolean;
    next_page: number | null;
  };
}

declare interface HisCenterPatientSearchResponse {
  results: Array<{
    citizen_id: string;
    status: "found" | "not_found" | "invalid";
    patient: HisCenterPatient | null;
  }>;
}
