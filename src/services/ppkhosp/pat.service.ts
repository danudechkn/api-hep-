// import { Request, Response } from "express";
// import
import Pat from "../../models/ppkhosp/pat";

export class PatService {
  static async getAll() {
    return await Pat.findAll({ limit: 10 });
  }
}
