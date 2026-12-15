export const HCV_LAB_RESULT_SUBITEM_IDS = [33711901] as const;
export const HBV_LAB_RESULT_SUBITEM_IDS = [33712001, 33712006] as const;

export const HCV_LAB_ORDER_ITEM_IDS = [
  337138, // HCV viral load (สปสช.)
  337139, // HCV PCR Qualitative
  337140, // HCV RNA (Qualitative)
  337141, // HCV viral load (Quantitative)
  337188, // HCV viral load screening (สปสช.)
  339542, // HCV Viral Load (เฉพาะHIV สปสช.เท่านั้น)
  339596, // HCV Viral Load(Quantitative)
  339600, // HCV Viral Load (5 กลุ่ม ตามประกาศ สปสช.เท่านั้น)
] as const;

export const HBV_LAB_ORDER_ITEM_IDS = [
  337130, // HBV DNA(Qualitative)
  337132, // HBV Viral Load(Quantitative)รพ.รามาฯ
  339595, // HBV Viral Load(Quatitative)*ชำระเงินตามสิทธิ์
  339756, // HBV Viral Load(โครงการเขต6)
] as const;

export const formatHn = (hn: number | string): string =>
  String(hn).trim().padStart(7, "0");

export const formatHn9 = (hn: number | string): string =>
  String(hn).trim().padStart(9, "0");

export const formatBangkokIsoTime = (date: Date = new Date()): string => {
  const bangkok = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const yyyy = bangkok.getUTCFullYear();
  const mm = String(bangkok.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(bangkok.getUTCDate()).padStart(2, "0");
  const hh = String(bangkok.getUTCHours()).padStart(2, "0");
  const mi = String(bangkok.getUTCMinutes()).padStart(2, "0");
  const ss = String(bangkok.getUTCSeconds()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}:${ss}+07:00`;
};

export const formatPatientName = (
  prename: string | null,
  firstname: string | null,
  lastname: string | null,
): string => {
  const firstPart = `${(prename ?? "").trim()}${(firstname ?? "").trim()}`;
  const lastPart = (lastname ?? "").trim();
  return [firstPart, lastPart].filter(Boolean).join(" ").trim();
};

export const formatSex = (sex: number | null): "ชาย" | "หญิง" | null => {
  if (sex === 1) return "ชาย";
  if (sex === 2) return "หญิง";
  return null;
};

export const mapHepPatientRowToDto = (row: HepPatientRawRow): HepPatientDTO => ({
  hn: formatHn(row.hn),
  name: formatPatientName(row.prename, row.firstname, row.lastname),
  sex: formatSex(row.sex !== null && row.sex !== undefined ? Number(row.sex) : null),
  date_of_birth: row.date_of_birth ?? null,
  hcv: Boolean(Number(row.hcv)),
  hbv: Boolean(Number(row.hbv)),
  hcv_first_date: row.hcv_first_date ?? null,
  hbv_first_date: row.hbv_first_date ?? null,
  last_evidence_date: row.last_evidence_date ?? null,
  last_visit: row.last_visit ?? null,
  death: Boolean(Number(row.death)),
});

export const buildHepPatientsSql = (
  hasSince: boolean,
  type: HepDiseaseType = "all",
): string => {
  const hcvSubIds = HCV_LAB_RESULT_SUBITEM_IDS.join(", ");
  const hbvSubIds = HBV_LAB_RESULT_SUBITEM_IDS.join(", ");
  const allSubIds = [...HCV_LAB_RESULT_SUBITEM_IDS, ...HBV_LAB_RESULT_SUBITEM_IDS].join(", ");

  const hcvLabIds = HCV_LAB_ORDER_ITEM_IDS.join(", ");
  const hbvLabIds = HBV_LAB_ORDER_ITEM_IDS.join(", ");
  const allLabIds = [...HCV_LAB_ORDER_ITEM_IDS, ...HBV_LAB_ORDER_ITEM_IDS].join(", ");

  const icdHcvCond = "icdcode IN ('B171', 'B182')";
  const icdHbvCond =
    "icdcode IN ('B170', 'B180', 'Z225') OR icdcode LIKE 'B16%' OR icdcode LIKE 'B181%'";
  const icdAllCond = `(${icdHcvCond} OR ${icdHbvCond})`;

  const havingConditions: string[] = [];
  if (type === "hcv") havingConditions.push("MAX(is_hcv) = 1");
  else if (type === "hbv") havingConditions.push("MAX(is_hbv) = 1");
  if (hasSince) havingConditions.push("MAX(ev_date) >= :since");
  const havingClause =
    havingConditions.length > 0 ? `HAVING ${havingConditions.join(" AND ")}` : "";

  return `
    WITH evidence AS (
      SELECT
        hn,
        CASE WHEN ${icdHcvCond} THEN 1 ELSE 0 END AS is_hcv,
        CASE WHEN ${icdHbvCond} THEN 1 ELSE 0 END AS is_hbv,
        diagdate AS ev_date
      FROM pat_diag
      WHERE ${icdAllCond}
        AND (flag_status IS NULL OR flag_status <> 'C')

      UNION ALL

      SELECT
        hn,
        CASE WHEN ${icdHcvCond} THEN 1 ELSE 0 END AS is_hcv,
        CASE WHEN ${icdHbvCond} THEN 1 ELSE 0 END AS is_hbv,
        DATE(editdatetime) AS ev_date
      FROM ipd_diag
      WHERE ${icdAllCond}
        AND (flag_status IS NULL OR flag_status <> 'C')

      UNION ALL

      SELECT
        hn,
        CASE WHEN subitemid IN (${hcvSubIds}) THEN 1 ELSE 0 END AS is_hcv,
        CASE WHEN subitemid IN (${hbvSubIds}) THEN 1 ELSE 0 END AS is_hbv,
        DATE(resultdatetime) AS ev_date
      FROM lab_result
      WHERE subitemid IN (${allSubIds})
        AND valuecode = 'Positive'

      UNION ALL

      SELECT
        hn,
        CASE WHEN serviceitemid IN (${hcvLabIds}) THEN 1 ELSE 0 END AS is_hcv,
        CASE WHEN serviceitemid IN (${hbvLabIds}) THEN 1 ELSE 0 END AS is_hbv,
        orderdate AS ev_date
      FROM pat_orderitem
      WHERE servicetype = 'L'
        AND serviceitemid IN (${allLabIds})
        AND (flag_cancel IS NULL OR flag_cancel <> 'Y')

      UNION ALL

      SELECT
        hn,
        CASE WHEN itemid IN (${hcvLabIds}) THEN 1 ELSE 0 END AS is_hcv,
        CASE WHEN itemid IN (${hbvLabIds}) THEN 1 ELSE 0 END AS is_hbv,
        requestdate AS ev_date
      FROM pat_lab
      WHERE itemid IN (${allLabIds})
        AND (flag_cancel IS NULL OR flag_cancel <> 'Y')
    ),
    agg AS (
      SELECT
        hn,
        MAX(is_hcv) AS hcv,
        MAX(is_hbv) AS hbv,
        MIN(CASE WHEN is_hcv = 1 THEN ev_date END) AS hcv_first_date,
        MIN(CASE WHEN is_hbv = 1 THEN ev_date END) AS hbv_first_date,
        MAX(ev_date) AS last_evidence_date
      FROM evidence
      WHERE hn IS NOT NULL
      GROUP BY hn
      ${havingClause}
    ),
    paged AS (
      SELECT
        hn,
        hcv,
        hbv,
        hcv_first_date,
        hbv_first_date,
        last_evidence_date,
        COUNT(*) OVER() AS total_count
      FROM agg
      ORDER BY last_evidence_date DESC, hn ASC
      LIMIT :limit OFFSET :offset
    )
    SELECT
      paged.hn,
      p.prename,
      p.firstname,
      p.lastname,
      p.sex,
      DATE_FORMAT(p.birthdatetime, '%Y-%m-%d') AS date_of_birth,
      paged.hcv,
      paged.hbv,
      DATE_FORMAT(paged.hcv_first_date, '%Y-%m-%d') AS hcv_first_date,
      DATE_FORMAT(paged.hbv_first_date, '%Y-%m-%d') AS hbv_first_date,
      DATE_FORMAT(paged.last_evidence_date, '%Y-%m-%d') AS last_evidence_date,
      DATE_FORMAT(
        (SELECT MAX(pv.visitdate) FROM pat_visit pv WHERE pv.hn = p.hn),
        '%Y-%m-%d'
      ) AS last_visit,
      EXISTS(
        SELECT 1
        FROM pat_dead pd
        WHERE pd.hn = p.hn
          AND (pd.flag_status IS NULL OR pd.flag_status <> 'C')
      ) AS death,
      paged.total_count
    FROM paged
    INNER JOIN pat p ON p.hn = paged.hn
    ORDER BY paged.last_evidence_date DESC, paged.hn ASC
  `;
};
