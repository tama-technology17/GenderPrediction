import { Router } from "express";
import { getStats } from "../services/genderService.js";
import { getRecordCount } from "../services/jsonDatabase.js";

const router = Router();

/**
 * GET /stats
 * Server statistics endpoint
 */
router.get("/", async (req, res, next) => {
  try {
    const serviceStats = getStats();
    const totalNames = await getRecordCount();

    res.status(200).json({
      success: true,
      data: {
        totalNamesStored: totalNames,
        memoryCacheSize: serviceStats.memoryCacheSize,
        totalRequests: serviceStats.totalRequests,
        aiRequests: serviceStats.aiRequests,
        cacheHits: serviceStats.cacheHits,
        databaseHits: serviceStats.databaseHits,
        uptime: serviceStats.uptime,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
