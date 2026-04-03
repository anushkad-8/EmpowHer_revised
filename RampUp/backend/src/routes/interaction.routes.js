import express from "express";
import {
  trackInteraction,
  getAdaptiveExplanations,
  calculateReadinessEvolution
} from "../controllers/interaction.controller.js";

const router = express.Router();

// Track user interaction
router.post("/:userId/track", trackInteraction);

// Get adaptive explanations
router.get("/:userId/explanations", getAdaptiveExplanations);

// Get readiness evolution
router.get("/:userId/readiness", calculateReadinessEvolution);

export default router;
