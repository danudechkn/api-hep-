declare interface PatAgeInfo {
  years: number;
  months: number;
  days: number;
  text: string;
}

declare interface PatDrugAllergyDTO {
  drugName: string;
  symptom: string | null;
  level: string | null;
}

declare interface PatAdmitHeaderDTO {
  an: number;
  hn: number | null;
  name: string;
  sex: string | null;
  citizencardno: string | null;
  birthDate: Date | string | null;
  age: PatAgeInfo | null;
  bloodGroup: string | null;
  phone: string | null;
  address: string;
  admitDate: Date | string | null;
  dischargeDate: Date | string | null;
  los: number | null;
  weight: number | null;
  height: number | null;
  ward: string | null;
  coverage: string | null;
  admitDoctor: string | null;
  dischargeType: string | null;
  dischargeStatus: string | null;
  drugAllergies: PatDrugAllergyDTO[];
}

declare interface PatAddressRaw {
  house?: string | null;
  moo?: string | null;
  soy?: string | null;
  road?: string | null;
  tambon?: string | null;
  amphur?: string | null;
  province?: string | null;
  postcode?: string | null;
  phone?: string | null;
  flag_status?: string | null;
  tambonInfo?: { detailtext?: string | null } | null;
  amphurInfo?: { detailtext?: string | null } | null;
  provinceInfo?: { detailtext?: string | null } | null;
}
