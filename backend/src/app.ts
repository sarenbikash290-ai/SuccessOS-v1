import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { errorHandler } from "./middleware/error.middleware";
import studentRoutes from "./routes/student.routes";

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

// Centralized error handling - must be last
app.use(errorHandler);

export default app;
