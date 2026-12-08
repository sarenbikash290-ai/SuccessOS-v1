import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { errorHandler } from "./middleware/error.middleware";
import studentRoutes from "./routes/student.routes";
import attendanceRoutes from "./routes/attendance.routes";
import academicsRoutes from "./routes/academics.routes";
import interventionsRoutes from "./routes/interventions.routes";
import activityRoutes from "./routes/activity.routes";
import settingsRoutes from "./routes/settings.routes";
import aiRoutes from "./routes/ai.routes";

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "success",
    message: "SuccessOS backend is running"
  });
});

app.use("/api/students", studentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/academics", academicsRoutes);
app.use("/api/interventions", interventionsRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/ai", aiRoutes);

// Centralized error handling - must be last
app.use(errorHandler);

export default app;
