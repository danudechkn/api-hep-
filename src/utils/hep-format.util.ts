export const round2 = (num: number): number => Math.round(num * 100) / 100;

export const trimOrNull = (val: string | number | null | undefined): string | null => {
  if (val === null || val === undefined) return null;
  const trimmed = String(val).trim();
  return trimmed.length > 0 ? trimmed : null;
};

export const parseNumericLabValue = (value: string | null | undefined): number | null => {
  if (!value) return null;
  const cleaned = value.replace(/,/g, "").trim();
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
};

export const parseViralLoadValue = (
  valuecode: string | null,
): { numeric: number | null; text: string | null } => {
  if (!valuecode) return { numeric: null, text: null };
  const trimmed = valuecode.trim();
  if (/not\s*detected|undetect|target\s*not\s*detected|negative/i.test(trimmed)) {
    return { numeric: 0, text: trimmed };
  }
  const num = parseNumericLabValue(trimmed);
  if (num !== null) return { numeric: num, text: trimmed };
  const embedded = trimmed.replace(/,/g, "").match(/\d+(\.\d+)?/);
  return {
    numeric: embedded ? Number(embedded[0]) : null,
    text: trimmed,
  };
};

export const mapPatientRight = (
  nhsoMainInscl: string | null,
  coverageName: string | null,
): { patient_right: string | null; other_patient_right: string | null } => {
  const code = (nhsoMainInscl ?? "").trim().toUpperCase();
  const name = coverageName?.trim() || null;
  if (code === "OFC" || code === "LGO" || code === "BKK" || code === "BMT") {
    return { patient_right: "เบิกสิทธิข้าราชการ/รัฐวิสาหกิจ", other_patient_right: null };
  }
  if (code === "UCS" || code === "WEL") {
    return { patient_right: "บัตรทอง", other_patient_right: null };
  }
  if (code === "SSS") {
    return { patient_right: "ประกันสังคม", other_patient_right: null };
  }
  if (code === "PVT" || code === "STP") {
    return { patient_right: "เงินสด", other_patient_right: null };
  }
  if (name) {
    return { patient_right: "อื่นๆ", other_patient_right: name };
  }
  return { patient_right: null, other_patient_right: null };
};

export const classifyImagingModality = (
  procedureName: string,
  reportBody: string,
): "ultrasound" | "ct_scan" | "mri" | null => {
  const proc = procedureName.trim();
  if (/\bmri\b/i.test(proc)) return "mri";
  if (/\bct\b/i.test(proc)) return "ct_scan";
  if (/\bus\b|ultrasound/i.test(proc)) return "ultrasound";

  // Strip Comparison lines so "Comparison : previous CT study" does not misclassify an US report
  const cleanedBody = reportBody
    .split(/\r?\n/)
    .filter((line) => !/^\s*comparison\s*:/i.test(line))
    .join("\n");
  const head = cleanedBody.slice(0, 200);

  if (/\bmri\b/i.test(head)) return "mri";
  if (/\bct\b/i.test(head)) return "ct_scan";
  if (/\bus\b|ultrasound|echogenicity|parenchyma\s+echo|hyperechoic|hypoechoic/i.test(cleanedBody)) {
    return "ultrasound";
  }
  return null;
};
