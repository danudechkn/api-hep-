import express from "express";
import { HepController } from "@/controllers/ppkhosp/hep.controller";
import {
  globalRateLimiter,
  hisCenterRateLimiter,
} from "@/middlewares/rateLimiter.middleware";
import { requireApiKey } from "@/middlewares/apiKey.middleware";

const router = express.Router();

router.get(
  "/health",
  hisCenterRateLimiter,
  HepController.healthCheck,
);
router.get(
  "/hep/patients",
  globalRateLimiter,
  requireApiKey,
  HepController.getPatients,
);
router.post(
  "/patients/search",
  hisCenterRateLimiter,
  requireApiKey,
  HepController.searchPatients,
);

export default router;
