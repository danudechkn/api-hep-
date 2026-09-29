import { Request, Response } from "express";
import ResponseUtil from "../../utils/response.util";
import { TestService } from "../../services/itppk/test.service";
import "../../models/itcenter";

export class TestController {
  static async getAll(req: Request, res: Response) {
    try {
      const list = await TestService.getAll();
      return ResponseUtil.success(res, list);
    } catch (error) {
      return ResponseUtil.error(res, error, "Failed to fetch pat");
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const { name } = req.body;
      if (!name) {
        return ResponseUtil.badRequest(res, "name are required");
      }

      const created = await TestService.create(req.body);
      return ResponseUtil.created(res, created, "text created successfully");
    } catch (error) {
      return ResponseUtil.error(res, error, "Failed to create");
    }
  }

  static async getOne(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const list = await TestService.getOne(Number(id));
      return ResponseUtil.success(res, list);
    } catch (error) {
      return ResponseUtil.error(res, error, "Failed to fetch pat");
    }
  }

  static async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { name } = req.body;
      if (!name) {
        return ResponseUtil.badRequest(res, "name are required");
      }

      const updated = await TestService.update(Number(id), req.body);
      return ResponseUtil.success(res, updated, "text updated successfully");
    } catch (error) {
      return ResponseUtil.error(res, error, "Failed to update");
    }
  }

  static async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const deleted = await TestService.delete(Number(id));
      return ResponseUtil.success(res, deleted, "text deleted successfully");
    } catch (error) {
      return ResponseUtil.error(res, error, "Failed to delete");
    }
  }
}
