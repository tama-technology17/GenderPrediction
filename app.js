import express from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import dotenv from "dotenv";

import { requestLogger } from "./utils/logger.js";
import { globalLimiter } from "./middleware/rateLimit.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";

import genderRoutes from "./routes/gender.js";
import healthRoutes from "./routes/health.js";
import statsRoutes from "./routes/stats.js";

dotenv.config();

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());
app.use(compression());

// Hide Express header
app.disable("x-powered-by");

// Body parser with limit
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// Logging
app.use(requestLogger);

// Global rate limiting
app.use(globalLimiter);

// Routes
app.use("/api/gender", genderRoutes);
app.use("/health", healthRoutes);
app.use("/stats", statsRoutes);

// 404 handler
app.use(notFound);

// Centralized error handler
app.use(errorHandler);

export default app;
