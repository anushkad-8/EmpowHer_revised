import { Router } from "express";
import * as ctrl from "../controllers/projectUpdate.controller.js";

const router = Router();

router.post("/:userId", ctrl.create);
router.get("/:userId", ctrl.list);
router.get("/:userId/summary", ctrl.leaveSummary);

export default router;
