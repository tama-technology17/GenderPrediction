import { Router } from "express";

const router = Router();

/**
 * GET /health
 * Health check endpoint
 */
router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: `${Math.floor(process.uptime())}s`,
  });
});

export default router;
