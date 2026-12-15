import rateLimit, { ipKeyGenerator } from "express-rate-limit";

export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests from this IP, please try again after 15 minutes.",
    errorCode: "RATE_LIMIT_EXCEEDED",
  },
});

export const hisCenterRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: Number(process.env.HEP_RATE_LIMIT_PER_MINUTE) || 60,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res, _next, options) => {
    const retryAfterSeconds = Math.ceil(options.windowMs / 1000);
    res.setHeader("Retry-After", String(retryAfterSeconds));
    res.status(options.statusCode).json({
      success: false,
      message: "Too many requests, please retry later.",
      errorCode: "RATE_LIMIT_EXCEEDED",
    });
  },
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const email = req.body?.email
      ? String(req.body.email).toLowerCase().trim()
      : "";
    return `${ipKeyGenerator(req.ip || "0.0.0.0")}_${email}`;
  },
  message: {
    success: false,
    message:
      "Too many login attempts. Your account or IP is temporarily restricted for 15 minutes.",
    errorCode: "AUTH_RATE_LIMIT_EXCEEDED",
  },
});
