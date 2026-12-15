import {
  HBV_LAB_ORDER_ITEM_IDS,
  HCV_LAB_ORDER_ITEM_IDS,
} from "@/helpers/hep.helper";

export const HIS_CENTER_LAB_ITEM_IDS = [
  335101, // CBC (WBC, Hgb, Hct, Plt)
  350005, // CBC (Checkup)
  335301, // Hct
  332101, // BUN
  350014, // BUN (Checkup)
  332102, // Creatinine
  350015, // Creatinine (Checkup)
  332109, // Albumin
  332110, // Total Bilirubin
  332111, // Direct Bilirubin
  332113, // AST (SGOT)
  332114, // ALT (SGPT)
  337106, // AFP
  339601, // PIVKA-II / AFP
  339707, // PIVKA-II / AFP
  337119, // Anti-HCV
  337120, // HBsAg
  337121, // HBeAg
  337124, // Anti-HIV
  ...HCV_LAB_ORDER_ITEM_IDS,
  ...HBV_LAB_ORDER_ITEM_IDS,
] as const;

export const buildSqlInParams = (
  prefix: string,
  values: ReadonlyArray<string | number>,
): { placeholders: string; replacements: Record<string, string | number> } => {
  const placeholders: string[] = [];
  const replacements: Record<string, string | number> = {};
  values.forEach((value, idx) => {
    const key = `${prefix}_${idx}`;
    placeholders.push(`:${key}`);
    replacements[key] = value;
  });
  return { placeholders: placeholders.join(", "), replacements };
};

export const buildHisCenterResolveHnsByCidsSql = (cidsIn: string): string => `
  SELECT hn, citizencardno
  FROM pat
  WHERE citizencardno IN (${cidsIn})
  ORDER BY hn DESC
`;

export const buildHisCenterGeneralBatchSql = (hnsIn: string): string => `
  SELECT
    p.hn,
    p.citizencardno,
    DATE_FORMAT(p.birthdatetime, '%Y-%m-%d') AS date_of_birth,
    p.prename,
    p.firstname,
    p.lastname,
    p.sex,
    pa.house,
    pa.moo,
    pa.soy,
    pa.road,
    pa.tambon,
    pa.amphur,
    pa.province,
    pa.postcode,
    pa.phone,
    tambon_ref.detailtext AS tambon_name,
    amphur_ref.detailtext AS amphur_name,
    prov_ref.detailtext AS province_name,
    pc.prename AS contact_prename,
    pc.firstname AS contact_firstname,
    pc.lastname AS contact_lastname,
    pc.relation AS contact_relation,
    pc.phone AS contact_phone,
    pv.coveragecode AS coverage_code,
    cov.detailtext AS coverage_name,
    cov.pttype,
    cov.nhso_maininscl
  FROM pat p
  LEFT JOIN pat_address pa ON pa.id = (
    SELECT pa2.id
    FROM pat_address pa2
    WHERE pa2.hn = p.hn
    ORDER BY CASE WHEN pa2.flag_status = 'A' THEN 0 ELSE 1 END, pa2.id DESC
    LIMIT 1
  )
  LEFT JOIN addressname tambon_ref ON tambon_ref.addresscode = pa.tambon
  LEFT JOIN addressname amphur_ref ON amphur_ref.addresscode = CONCAT(LEFT(pa.amphur, 4), '00')
  LEFT JOIN addressname prov_ref ON prov_ref.addresscode = CONCAT(LEFT(pa.province, 2), '0000')
  LEFT JOIN pat_contact pc ON pc.id = (
    SELECT pc2.id
    FROM pat_contact pc2
    WHERE pc2.hn = p.hn
    ORDER BY CASE WHEN pc2.flag_status = 'A' THEN 0 ELSE 1 END, pc2.id DESC
    LIMIT 1
  )
  LEFT JOIN pat_visit pv ON pv.id = (
    SELECT pv2.id
    FROM pat_visit pv2
    WHERE pv2.hn = p.hn
    ORDER BY pv2.visitdate DESC, pv2.id DESC
    LIMIT 1
  )
  LEFT JOIN coveragecode cov ON cov.coveragecode = pv.coveragecode
  WHERE p.hn IN (${hnsIn})
`;

export const buildHisCenterVitalsBatchSql = (hnsIn: string): string => `
  SELECT
    hn,
    DATE_FORMAT(dodate, '%Y-%m-%dT00:00:00+07:00') AS measured_at,
    weight,
    height
  FROM pat_vitalsign
  WHERE hn IN (${hnsIn})
  UNION ALL
  SELECT
    hn,
    DATE_FORMAT(Startdate, '%Y-%m-%dT00:00:00+07:00') AS measured_at,
    Body_weight AS weight,
    Height AS height
  FROM opd_screen
  WHERE hn IN (${hnsIn})
  ORDER BY measured_at DESC
`;

export const buildHisCenterDiagnosesBatchSql = (hnsIn: string): string => `
  SELECT
    d.hn,
    d.icdcode,
    COALESCE(MAX(i.icddesc), MAX(i.icddesc_thai), d.icdcode) AS icddesc,
    DATE_FORMAT(MAX(d.ev_dt), '%Y-%m-%dT%H:%i:%s+07:00') AS diagnosed_at
  FROM (
    SELECT hn, icdcode, TIMESTAMP(diagdate) AS ev_dt
    FROM pat_diag
    WHERE hn IN (${hnsIn})
      AND icdcode IS NOT NULL
      AND (flag_status IS NULL OR flag_status <> 'C')
    UNION ALL
    SELECT hn, icdcode, editdatetime AS ev_dt
    FROM ipd_diag
    WHERE hn IN (${hnsIn})
      AND icdcode IS NOT NULL
      AND (flag_status IS NULL OR flag_status <> 'C')
  ) d
  LEFT JOIN icd i ON i.icdcode = d.icdcode
  GROUP BY d.hn, d.icdcode
  ORDER BY diagnosed_at DESC
`;

export const buildHisCenterLabsBatchSql = (hnsIn: string): string => {
  const itemIds = HIS_CENTER_LAB_ITEM_IDS.join(", ");
  return `
    SELECT
      lr.hn,
      lr.itemid,
      lr.subitemid,
      i.itemname,
      lr.valuecode,
      lr.unitresult,
      lr.normalvalue,
      DATE_FORMAT(lr.resultdatetime, '%Y-%m-%dT%H:%i:%s+07:00') AS reported_at
    FROM lab_result lr
    LEFT JOIN lab_item i ON i.itemid = lr.itemid
    WHERE lr.hn IN (${hnsIn})
      AND lr.itemid IN (${itemIds})
      AND lr.valuecode IS NOT NULL
      AND lr.valuecode <> ''
      AND lr.valuecode NOT REGEXP 'รอผล|pending|cancel'
      AND (lr.flag_active IS NULL OR lr.flag_active <> 'N')
    ORDER BY lr.resultdatetime DESC, lr.id DESC
  `;
};

export const buildHisCenterImagingBatchSql = (
  hnsIn: string,
  hnVariantsIn: string,
): string => `
  SELECT
    hn,
    DATE_FORMAT(reportdatetime, '%Y-%m-%dT%H:%i:%s+07:00') AS examined_at,
    xrayprocedure AS procedure_name,
    xrayfinding AS report_text,
    xraydiagnosis AS conclusion
  FROM xray_report
  WHERE hn IN (${hnsIn})
    AND (flag_cancel IS NULL OR flag_cancel <> 'Y')
  UNION ALL
  SELECT
    CAST(x.patient_id AS UNSIGNED) AS hn,
    DATE_FORMAT(STR_TO_DATE(LEFT(x.approve_dttm, 14), '%Y%m%d%H%i%s'), '%Y-%m-%dT%H:%i:%s+07:00') AS examined_at,
    o.servicename AS procedure_name,
    x.report_text,
    x.conclusion
  FROM xray_reportpacs x
  LEFT JOIN pat_orderitem o ON o.id = x.orderitemid
  WHERE x.patient_id IN (${hnVariantsIn})
    AND (x.flag_cancel IS NULL OR x.flag_cancel <> 'Y')
  ORDER BY examined_at DESC
`;

export const buildHisCenterImmunosuppressiveBatchSql = (hnsIn: string): string => `
  SELECT
    pd.hn,
    pd.itemid,
    MAX(pd.itemname) AS itemname,
    DATE_FORMAT(MAX(pd.requestdate), '%Y-%m-%dT00:00:00+07:00') AS prescribed_at
  FROM pat_drug pd
  WHERE pd.hn IN (${hnsIn})
    AND (pd.flag_cancel IS NULL OR pd.flag_cancel <> 'Y')
    AND (
      pd.itemname LIKE '%Prednisolone%'
      OR pd.itemname LIKE '%Dexamethasone%'
      OR pd.itemname LIKE '%Methylprednisolone%'
      OR pd.itemname LIKE '%Hydrocortisone%'
      OR pd.itemname LIKE '%Azathioprine%'
      OR pd.itemname LIKE '%Mycophenolate%'
      OR pd.itemname LIKE '%Tacrolimus%'
      OR pd.itemname LIKE '%Cyclosporine%'
      OR pd.itemname LIKE '%Methotrexate%'
      OR pd.itemname LIKE '%Cyclophosphamide%'
      OR pd.itemname LIKE '%Rituximab%'
      OR pd.itemname LIKE '%Infliximab%'
      OR pd.itemname LIKE '%Adalimumab%'
    )
  GROUP BY pd.hn, pd.itemid
  ORDER BY prescribed_at DESC
`;
