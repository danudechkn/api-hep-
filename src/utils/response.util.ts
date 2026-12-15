import { Response } from "express";
import { logger } from "@/utils/logger.util";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  errorCode?: string;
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

  static badRequest(
    res: Response,
    message: string = "Bad request",
    errorCode: string = "VALIDATION_ERROR",
  ) {
    return res.status(400).json({
      success: false,
      message,
      errorCode,
    });
  }

  static notFound(
    res: Response,
    message: string = "Resource not found",
    errorCode: string = "NOT_FOUND",
  ) {
    return res.status(404).json({
      success: false,
      message,
      errorCode,
    });
  }

  static error(
    res: Response,
    error: unknown,
    message: string = "Internal server error",
    statusCode: number = 500,
  ) {
    logger.error({ err: error }, message);
    const isProd = process.env.NODE_ENV === "production";
    const errMessage =
      !isProd && error instanceof Error && error.message
        ? error.message
        : message;

    return res.status(statusCode).json({
      success: false,
      message: errMessage,
      errorCode: "INTERNAL_SERVER_ERROR",
    });
  }
}

export default ResponseUtil;
