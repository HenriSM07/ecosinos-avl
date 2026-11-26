import { Router } from "express";
import {
  createTelemetryPoint,
  createTelemetryBatch,
  getTelemetryByDevice,
  listTelemetryDevices,
} from "../controllers/telemetry.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.post("/", authenticate, createTelemetryPoint);
router.post("/batch", authenticate, createTelemetryBatch);
router.get("/devices", authenticate, listTelemetryDevices);
router.get("/device/:deviceId", authenticate, getTelemetryByDevice);

export default router;
