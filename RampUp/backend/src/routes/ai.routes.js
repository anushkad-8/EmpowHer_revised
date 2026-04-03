import express from "express";
import {
  aiStatus,
  generateRampDownPlan,
  generateRampUpPlan,
  generateTeamSummary,
  generateExpectationSuggestions,
  adaptPlan
} from "../controllers/ai.controller.js";

const router = express.Router();

router.get("/status", aiStatus);
router.post("/generate-ramp-down", generateRampDownPlan);

// Generate ramp-up plan
router.post("/generate-ramp-up", generateRampUpPlan);

// Generate team summary
router.post("/generate-team-summary", generateTeamSummary);

// Generate expectation suggestions
router.post("/generate-expectations", generateExpectationSuggestions);

// Adapt existing plan
router.post("/adapt-plan", adaptPlan);

export default router;
