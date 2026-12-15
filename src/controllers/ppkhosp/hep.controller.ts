import { Request, Response } from "express";
import { HepService } from "@/services/ppkhosp/hep.service";
import { formatBangkokIsoTime } from "@/helpers/hep.helper";
import {
  hepPatientsQuerySchema,
  hisCenterPatientSearchSchema,
} from "@/validators/hep.schema";
import ResponseUtil from "@/utils/response.util";

export class HepController {
  static async healthCheck(_req: Request, res: Response) {
    const isHealthy = await HepService.checkHealth();
    const time = formatBangkokIsoTime();
    if (!isHealthy) {
      return res.status(503).json({ status: "unavailable", time });
    }
    return res.status(200).json({ status: "ok", time });
  }

  static async getPatients(req: Request, res: Response) {
    try {
      const parsed = hepPatientsQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        const firstMessage =
          parsed.error.issues[0]?.message || "พารามิเตอร์ query ไม่ถูกต้อง";
        return ResponseUtil.badRequest(res, firstMessage);
      }

      const result = await HepService.getPatients(parsed.data);
      return ResponseUtil.success(res, result);
    } catch (error) {
      return ResponseUtil.error(res, error, "Failed to fetch HEP patients");
    }
  }

  static async searchPatients(req: Request, res: Response) {
    try {
      const parsed = hisCenterPatientSearchSchema.safeParse(req.body);
      if (!parsed.success) {
        const firstMessage =
          parsed.error.issues[0]?.message || "ข้อมูล citizen_ids ไม่ถูกต้อง";
        return ResponseUtil.badRequest(res, firstMessage);
      }

      const result = await HepService.searchPatientsByCitizenIds(
        parsed.data.citizen_ids,
      );
      return res.status(200).json(result);
    } catch (error) {
      return ResponseUtil.error(res, error, "Failed to search patients");
    }
  }
}
