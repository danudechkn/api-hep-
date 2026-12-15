import express from "express";
import cors from "cors";
import compression from "compression";
import helmet from "helmet";
import hpp from "hpp";
import userRoutes from "@/routes/user.route";
import adminRoutes from "@/routes/admin.route";
import authRoutes from "@/routes/auth.route";
import publicRoutes from "@/routes/public.route";
import hepRoutes from "@/routes/hep.route";
import { traceMiddleware } from "@/middlewares/trace.middleware";
import { globalRateLimiter } from "@/middlewares/rateLimiter.middleware";

const app = express();

const allowedOrigins = (
  process.env.CORS_ORIGINS || "http://localhost:3000,http://127.16.46.64:3000"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  }),
);
app.use(compression());
app.use(express.json({ limit: "10kb" }));
app.use(hpp());
app.use(traceMiddleware);

app.use(hepRoutes);
app.use("/api", globalRateLimiter);
app.use("/api", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/public", publicRoutes);

export default app;
