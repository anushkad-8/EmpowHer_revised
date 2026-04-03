import { Schema, model } from "mongoose";

const ProjectUpdateSchema = new Schema(
  {
    userId: { type: String, required: true, index: true },
    author: { type: String, required: true },
    authorRole: { type: String, default: "team_member" },
    timestamp: { type: Date, default: Date.now },
    text: { type: String, required: true },
    whyItMatters: { type: String },
    tags: [{ type: String }], // backend, frontend, infra, design
  },
  { timestamps: true }
);

ProjectUpdateSchema.index({ userId: 1, timestamp: -1 });

export const ProjectUpdate = model("ProjectUpdate", ProjectUpdateSchema);
