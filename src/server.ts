import dotenv from "dotenv";
dotenv.config();
import app from "@/app";
import { logger } from "@/utils/logger.util";

const PORT = Number(process.env.PORTAPP || 3000);
const HOST = "0.0.0.0";

const server = app.listen(PORT, HOST, () => {
  logger.info({ port: PORT, host: HOST }, `Server running at http://localhost:${PORT}`);
});

const shutdown = (signal: string) => {
  logger.info({ signal }, "Shutting down server gracefully");
  server.close(() => {
    logger.info("HTTP server closed");
    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
