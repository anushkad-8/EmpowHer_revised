import express from "express";
import {
  getCurrentPhase,
  updatePhase,
  getPhaseHistory
} from "../controllers/phase.controller.js";

const router = express.Router();

// Get current phase for user
router.get("/:userId", getCurrentPhase);

// Update phase
router.put("/:userId", updatePhase);

// Get phase history
router.get("/:userId/history", getPhaseHistory);

export default router;
