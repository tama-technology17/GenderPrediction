import { Router } from "express";
import { validateNameQuery } from "../middleware/validation.js";
import { aiLimiter } from "../middleware/rateLimit.js";
import { getGenderPrediction } from "../services/genderService.js";
import { normalizeName } from "../utils/normalize.js";

const router = Router();

/**
 * GET /api/gender?name=andi
 * Predict gender with multi-layer caching
 */
router.get("/", validateNameQuery, aiLimiter, async (req, res, next) => {
  try {
    const normalizedName = normalizeName(req.validatedName);

    if (!normalizedName || normalizedName.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Invalid name after normalization",
      });
    }

    const result = await getGenderPrediction(normalizedName);
    return res.status(200).json(result);
  } catch (error) {
    // If AI service fails, return 503
    if (error.message?.includes("Groq") || error.message?.includes("AI")) {
      return res.status(503).json({
        success: false,
        message: "AI service unavailable",
      });
    }
    next(error);
  }
});

export default router;
