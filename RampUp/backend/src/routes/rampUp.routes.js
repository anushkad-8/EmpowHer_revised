import express from "express";
import {
  getRampUpPlan,
  createRampUpPlan,
  updateRampUpPlan,
  getRampDownPlan,
  getReadinessData,
  setPreparedness,
} from "../controllers/rampUp.controller.js";

const router = express.Router();

router.get("/plan/:userId", getRampUpPlan);
router.post("/plan", createRampUpPlan);
router.put("/plan/:userId", updateRampUpPlan);
router.get("/rampdown/:userId", getRampDownPlan);
router.get("/readiness/:userId", getReadinessData);
router.post("/preparedness/:userId", setPreparedness);

export default router;
