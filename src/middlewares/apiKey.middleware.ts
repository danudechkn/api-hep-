import crypto from "crypto";
import { NextFunction, Request, Response } from "express";
import { logger } from "@/utils/logger.util";

const sha256Buffer = (value: string): Buffer =>
  crypto.createHash("sha256").update(value, "utf8").digest();

const getConfiguredApiKeys = (): string[] => {
  const raw =
    process.env.HEP_API_KEYS ||
    process.env.HEP_API_KEY ||
    process.env.API_KEY ||
    "";
  return raw
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
};

export const isApiKeyValid = (
  providedKey: string,
  validKeys: string[],
): boolean => {
  const providedDigest = sha256Buffer(providedKey);
  let matched = false;
  for (const validKey of validKeys) {
    const expectedDigest = sha256Buffer(validKey);
    if (crypto.timingSafeEqual(providedDigest, expectedDigest)) {
      matched = true;
    }
  }
  return matched;
};

export function requireApiKey(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const validKeys = getConfiguredApiKeys();
  if (validKeys.length === 0) {
    logger.error("HEP_API_KEY is not configured in environment variables");
    return res.status(503).json({
      success: false,
      message: "API key authentication is not configured on the server",
      errorCode: "API_KEY_NOT_CONFIGURED",
    });
  }

  const rawHeader = req.headers["x-api-key"];
  const providedKey =
    typeof rawHeader === "string" ? rawHeader.trim() : "";

  if (!providedKey) {
    return res.status(401).json({
      success: false,
      message: "Missing X-API-Key header",
      errorCode: "UNAUTHORIZED",
    });
  }

  if (!isApiKeyValid(providedKey, validKeys)) {
    logger.warn(
      { requestId: req.headers["x-request-id"], ip: req.ip, url: req.originalUrl },
      "Rejected request with invalid X-API-Key",
    );
    return res.status(401).json({
      success: false,
      message: "Invalid X-API-Key",
      errorCode: "INVALID_API_KEY",
    });
  }

  return next();
}
