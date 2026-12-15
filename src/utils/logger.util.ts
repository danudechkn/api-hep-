import pino from "pino";

export const logger = pino({
  level:
    process.env.LOG_LEVEL ||
    (process.env.NODE_ENV === "production" ? "info" : "debug"),
  formatters: {
    level: (label) => ({ level: label }),
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  redact: {
    paths: [
      "req.headers.authorization",
      'req.headers["x-api-key"]',
      "req.headers.cookie",
      'res.headers["set-cookie"]',
      "password",
      "passwordHash",
      "token",
      "accessToken",
      "refreshToken",
      "creditCard",
      "nationalId",
      "citizencardno",
      "*.password",
      "*.citizencardno",
    ],
    censor: "[REDACTED]",
  },
});

export default logger;
