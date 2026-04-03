import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import rampUpRoutes from "./routes/rampUp.routes.js";
import phaseRoutes from "./routes/phase.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import interactionRoutes from "./routes/interaction.routes.js";
import projectUpdateRoutes from "./routes/projectUpdate.routes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const MONGODB_URI = process.env.MONGO_URI;;

// Connect to MongoDB
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error);
    // Continue without MongoDB for development
  });

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/health", (req, res) => {
  res.json({ 
    status: "ok", 
    message: "Ramp-Up API is running",
    mongodb: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
  });
});

// Routes
app.use("/api/rampup", rampUpRoutes);
app.use("/api/phase", phaseRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/interaction", interactionRoutes);
app.use("/api/project-updates", projectUpdateRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: "Something went wrong!",
    message: err.message
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
