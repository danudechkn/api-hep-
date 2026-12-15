import { QueryTypes } from "@sequelize/core";
import { sequelize } from "@/models/ppkhosp";
import {
  buildHepPatientsSql,
  formatHn,
  formatHn9,
  mapHepPatientRowToDto,
} from "@/helpers/hep.helper";
import {
  buildHisCenterDiagnosesBatchSql,
  buildHisCenterGeneralBatchSql,
  buildHisCenterImagingBatchSql,
  buildHisCenterImmunosuppressiveBatchSql,
  buildHisCenterLabsBatchSql,
  buildHisCenterResolveHnsByCidsSql,
  buildHisCenterVitalsBatchSql,
  buildSqlInParams,
} from "@/helpers/his-center-sql.helper";
import {
  assembleHisCenterPatient,
  isValidThaiCitizenId,
} from "@/helpers/his-center.helper";

const groupRowsByHn = <T extends { hn: number | string }>(rows: T[]): Map<number, T[]> => {
  const map = new Map<number, T[]>();
  for (const row of rows) {
    const key = Number(row.hn);
    const list = map.get(key) ?? [];
    list.push(row);
    map.set(key, list);
  }
  return map;
};

const buildEmptySearchResponse = (citizenIds: string[]): HisCenterPatientSearchResponse => ({
  results: citizenIds.map((raw) => ({
    citizen_id: raw,
    status: isValidThaiCitizenId(raw) ? "not_found" : "invalid",
    patient: null,
  })),
});

export class HepService {
  static async checkHealth(): Promise<boolean> {
    try {
      await sequelize.authenticate();
      return true;
    } catch {
      return false;
    }
  }

  static async getPatients(query: HepPatientsQuery): Promise<HepPatientsResult> {
    const offset = (query.page - 1) * query.limit;
    const sql = buildHepPatientsSql(Boolean(query.since), query.type);

    const replacements: Record<string, string | number> = {
      limit: query.limit,
      offset,
    };
    if (query.since) {
      replacements.since = query.since;
    }

    const rows = await sequelize.query<HepPatientRawRow>(sql, {
      type: QueryTypes.SELECT,
      replacements,
    });

    const total = rows.length > 0 ? Number(rows[0].total_count) : 0;
    const hasMore = query.page * query.limit < total;

    return {
      data: rows.map(mapHepPatientRowToDto),
      page: query.page,
      limit: query.limit,
      total,
      has_more: hasMore,
      type: query.type,
      since: query.since ?? null,
    };
  }

  static async searchPatientsByCitizenIds(
    citizenIds: string[],
  ): Promise<HisCenterPatientSearchResponse> {
    const validCids = Array.from(
      new Set(
        citizenIds
          .filter((raw) => isValidThaiCitizenId(raw))
          .map((raw) => raw.trim()),
      ),
    );

    if (validCids.length === 0) {
      return buildEmptySearchResponse(citizenIds);
    }

    const cidIn = buildSqlInParams("cid", validCids);
    const cidRows = await sequelize.query<{ hn: number | string; citizencardno: string }>(
      buildHisCenterResolveHnsByCidsSql(cidIn.placeholders),
      {
        type: QueryTypes.SELECT,
        replacements: cidIn.replacements,
      },
    );

    const cidToHn = new Map<string, number>();
    for (const row of cidRows) {
      const cid = String(row.citizencardno ?? "").replace(/\D/g, "");
      const hnNum = Number(row.hn);
      if (cid && Number.isFinite(hnNum) && !cidToHn.has(cid)) {
        cidToHn.set(cid, hnNum);
      }
    }

    const hns = Array.from(new Set(cidToHn.values()));
    if (hns.length === 0) {
      return buildEmptySearchResponse(citizenIds);
    }

    const hnVariants = Array.from(
      new Set(hns.flatMap((h) => [String(h), formatHn(h), formatHn9(h)])),
    );
    const hnIn = buildSqlInParams("hn", hns);
    const hnVarIn = buildSqlInParams("hnv", hnVariants);

    const [generalRows, vitalRows, diagRows, labRows, imagingRows, drugRows] =
      await Promise.all([
        sequelize.query<HisCenterGeneralRawRow>(
          buildHisCenterGeneralBatchSql(hnIn.placeholders),
          { type: QueryTypes.SELECT, replacements: hnIn.replacements },
        ),
        sequelize.query<HisCenterVitalRawRow>(
          buildHisCenterVitalsBatchSql(hnIn.placeholders),
          { type: QueryTypes.SELECT, replacements: hnIn.replacements },
        ),
        sequelize.query<HisCenterDiagRawRow>(
          buildHisCenterDiagnosesBatchSql(hnIn.placeholders),
          { type: QueryTypes.SELECT, replacements: hnIn.replacements },
        ),
        sequelize.query<HisCenterLabRawRow>(
          buildHisCenterLabsBatchSql(hnIn.placeholders),
          { type: QueryTypes.SELECT, replacements: hnIn.replacements },
        ),
        sequelize.query<HisCenterImagingRawRow>(
          buildHisCenterImagingBatchSql(hnIn.placeholders, hnVarIn.placeholders),
          {
            type: QueryTypes.SELECT,
            replacements: { ...hnIn.replacements, ...hnVarIn.replacements },
          },
        ),
        sequelize.query<HisCenterDrugRawRow>(
          buildHisCenterImmunosuppressiveBatchSql(hnIn.placeholders),
          { type: QueryTypes.SELECT, replacements: hnIn.replacements },
        ),
      ]);

    const generalMap = new Map<number, HisCenterGeneralRawRow>(
      generalRows.map((g) => [Number(g.hn), g]),
    );
    const vitalMap = groupRowsByHn(vitalRows);
    const diagMap = groupRowsByHn(diagRows);
    const labMap = groupRowsByHn(labRows);
    const imagingMap = groupRowsByHn(imagingRows);
    const drugMap = groupRowsByHn(drugRows);

    const patientByHn = new Map<number, HisCenterPatient>();
    for (const hn of hns) {
      const general = generalMap.get(hn);
      if (!general) continue;
      patientByHn.set(
        hn,
        assembleHisCenterPatient({
          general,
          vitals: vitalMap.get(hn) ?? [],
          diagnoses: diagMap.get(hn) ?? [],
          labs: labMap.get(hn) ?? [],
          imaging: imagingMap.get(hn) ?? [],
          drugs: drugMap.get(hn) ?? [],
        }),
      );
    }

    return {
      results: citizenIds.map((raw) => {
        if (!isValidThaiCitizenId(raw)) {
          return { citizen_id: raw, status: "invalid", patient: null };
        }
        const cid = raw.trim();
        const hn = cidToHn.get(cid);
        const patient = hn !== undefined ? patientByHn.get(hn) ?? null : null;
        return {
          citizen_id: cid,
          status: patient ? "found" : "not_found",
          patient,
        };
      }),
    };
  }
}
