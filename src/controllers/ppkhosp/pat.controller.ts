import { Request, Response } from "express";
import { PatService } from "../../services/ppkhosp/pat.service";
import ResponseUtil from "../../utils/response.util";
import "../../models/ppkhosp";

export class PatController {
  static async getAll(req: Request, res: Response) {
    try {
      const list = await PatService.getAll();
      return ResponseUtil.success(res, list);
    } catch (error) {
      return ResponseUtil.error(res, error, "Failed to fetch pat");
    }
  }
}
