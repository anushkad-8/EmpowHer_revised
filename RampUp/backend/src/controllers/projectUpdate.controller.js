import * as projectUpdateService from "../services/projectUpdate.service.js";
import * as summaryService from "../services/summary.service.js";
import { getUpdatesForSummary } from "../services/projectUpdate.service.js";

export async function create(req, res) {
  try {
    const { userId } = req.params;
    const { author, authorRole, text, whyItMatters, tags } = req.body;
    if (!text || !userId) {
      return res.status(400).json({ error: "userId and text are required" });
    }
    const update = await projectUpdateService.createUpdate(userId, {
      author,
      authorRole,
      text,
      whyItMatters,
      tags,
    });
    res.status(201).json(update);
  } catch (e) {
    console.error("projectUpdate create:", e);
    res.status(500).json({ error: "Failed to create update" });
  }
}

export async function list(req, res) {
  try {
    const { userId } = req.params;
    const { limit, skip } = req.query;
    const updates = await projectUpdateService.listUpdates(userId, {
      limit: limit ? parseInt(limit, 10) : 50,
      skip: skip ? parseInt(skip, 10) : 0,
    });
    res.json(updates);
  } catch (e) {
    console.error("projectUpdate list:", e);
    res.status(500).json({ error: "Failed to list updates" });
  }
}

export async function leaveSummary(req, res) {
  try {
    const { userId } = req.params;
    const { from, to, leaveStart, leaveEnd, employeeName, role } = req.query;
    const updates = await getUpdatesForSummary(userId, { from, to });
    const summary = await summaryService.buildLeaveSummary(updates, {
      leaveStart: leaveStart || from,
      leaveEnd: leaveEnd || to,
      employeeName,
      role,
    });
    res.json(summary);
  } catch (e) {
    console.error("leaveSummary:", e);
    res.status(500).json({ error: "Failed to build summary" });
  }
}
