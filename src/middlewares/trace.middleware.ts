import { Request, Response, NextFunction } from "express";
import { randomUUID } from "crypto";
import { logger } from "@/utils/logger.util";

export function traceMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const existingId = req.headers["x-request-id"];
  const requestId =
    typeof existingId === "string" && existingId.trim().length > 0
      ? existingId.trim()
      : randomUUID();

  req.headers["x-request-id"] = requestId;
  res.setHeader("X-Request-Id", requestId);

  const startTime = process.hrtime();

  res.on("finish", () => {
    const diff = process.hrtime(startTime);
    const durationMs = (diff[0] * 1e3 + diff[1] * 1e-6).toFixed(2);

    const logData = {
      requestId,
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      durationMs: `${durationMs}ms`,
      ip: req.ip,
      userAgent: req.get("user-agent"),
    };

    if (res.statusCode >= 500) {
      logger.error(logData, "HTTP Request Error");
    } else if (res.statusCode >= 400) {
      logger.warn(logData, "HTTP Request Warning");
    } else {
      logger.info(logData, "HTTP Request Completed");
    }
  });

  next();
}
