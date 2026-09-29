import { Response } from "express";

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  total?: number;
}

export class ResponseUtil {
  static success<T>(
    res: Response,
    data?: T,
    message: string = "Success",
    statusCode: number = 200,
  ) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
    });
  }

  static created<T>(
    res: Response,
    data?: T,
    message: string = "Created successfully",
  ) {
    return res.status(201).json({
      success: true,
      message,
      data,
    });
  }

  static badRequest(res: Response, message: string = "Bad request") {
    return res.status(400).json({
      success: false,
      message,
    });
  }

  static notFound(res: Response, message: string = "Resource not found") {
    return res.status(404).json({
      success: false,
      message,
    });
  }

  static error(
    res: Response,
    error: any,
    message: string = "Internal server error",
    statusCode: number = 500,
  ) {
    console.error("API Error:", error);
    return res.status(statusCode).json({
      success: false,
      message: error?.message || message,
    });
  }
}

export default ResponseUtil;
