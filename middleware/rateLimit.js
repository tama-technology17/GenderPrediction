import rateLimit from "express-rate-limit";

/**
 * Global rate limiter: 100 requests per 15 minutes
 */
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests, please try again later",
  },
  statusCode: 429,
});

/**
 * AI endpoint rate limiter: 3 requests per second per IP
 */
export const aiLimiter = rateLimit({
  windowMs: 1000, // 1 second
  max: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many AI requests, please slow down",
  },
  statusCode: 429,
});
