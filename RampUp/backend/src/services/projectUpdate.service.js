import { ProjectUpdate } from "../models/projectUpdate.model.js";

export async function createUpdate(userId, { author, authorRole, text, whyItMatters, tags }) {
  const doc = await ProjectUpdate.create({
    userId,
    author: author || "Team",
    authorRole: authorRole || "team_member",
    text,
    whyItMatters: whyItMatters || undefined,
    tags: tags || [],
  });
  return doc.toObject();
}

export async function listUpdates(userId, { limit = 50, skip = 0 } = {}) {
  const updates = await ProjectUpdate.find({ userId })
    .sort({ timestamp: -1 })
    .skip(skip)
    .limit(limit)
    .lean();
  return updates;
}

export async function getUpdatesForSummary(userId, { from, to } = {}) {
  const q = { userId };
  if (from || to) {
    q.timestamp = {};
    if (from) q.timestamp.$gte = new Date(from);
    if (to) q.timestamp.$lte = new Date(to);
  }
  const updates = await ProjectUpdate.find(q).sort({ timestamp: 1 }).lean();
  return updates;
}
