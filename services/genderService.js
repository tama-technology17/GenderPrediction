import { predictGenderWithAI } from "./ai.js";
import { findByName, appendRecord } from "./jsonDatabase.js";
import { TTLCache } from "../utils/ttlCache.js";

// In-memory cache with 1 hour TTL
const memoryCache = new TTLCache(60 * 60 * 1000);

// Debounce map: tracks pending AI requests for identical names
const pendingRequests = new Map();

// Stats tracking
const stats = {
  totalRequests: 0,
  cacheHits: 0,
  databaseHits: 0,
  aiRequests: 0,
  startTime: Date.now(),
};

/**
 * Get prediction for a name with multi-layer caching
 * @param {string} name - Normalized lowercase name
 * @returns {Promise<{success: boolean, cached: boolean, source: string, data: object, responseTime: string}>}
 */
export async function getGenderPrediction(name) {
  const startTime = performance.now();
  stats.totalRequests++;

  // Layer 1: Check memory cache
  const cached = memoryCache.get(name);
  if (cached) {
    stats.cacheHits++;
    const responseTime = `${Math.round(performance.now() - startTime)}ms`;
    return {
      success: true,
      cached: true,
      source: "memory",
      data: cached,
      responseTime,
    };
  }

  // Layer 2: Check JSON database
  const dbRecord = await findByName(name);
  if (dbRecord) {
    stats.databaseHits++;
    // Populate memory cache
    const data = {
      name: dbRecord.name,
      gender: dbRecord.gender,
      confidence: dbRecord.confidence,
    };
    memoryCache.set(name, data);

    const responseTime = `${Math.round(performance.now() - startTime)}ms`;
    return {
      success: true,
      cached: true,
      source: "database",
      data,
      responseTime,
    };
  }

  // Layer 3: Call AI with debounce support
  stats.aiRequests++;
  const aiResult = await getAIPredictionDebounced(name);

  // Save to database and memory cache
  await appendRecord(aiResult);
  memoryCache.set(name, {
    name: aiResult.name,
    gender: aiResult.gender,
    confidence: aiResult.confidence,
  });

  const responseTime = `${Math.round(performance.now() - startTime)}ms`;
  return {
    success: true,
    cached: false,
    source: "groq",
    data: {
      name: aiResult.name,
      gender: aiResult.gender,
      confidence: aiResult.confidence,
    },
    responseTime,
  };
}

/**
 * Get AI prediction with debounce for identical names
 * If multiple requests for the same name arrive simultaneously,
 * only one AI call is made and others wait for the result.
 * @param {string} name
 * @returns {Promise<{name: string, gender: string, confidence: number}>}
 */
async function getAIPredictionDebounced(name) {
  // Check if there's already a pending request for this name
  const existing = pendingRequests.get(name);
  if (existing) {
    return existing;
  }

  // Create new promise and store it
  const promise = predictGenderWithAI(name)
    .then((result) => {
      pendingRequests.delete(name);
      return result;
    })
    .catch((error) => {
      pendingRequests.delete(name);
      throw error;
    });

  pendingRequests.set(name, promise);
  return promise;
}

/**
 * Get current stats
 * @returns {object}
 */
export function getStats() {
  return {
    ...stats,
    memoryCacheSize: memoryCache.size(),
    uptime: `${Math.floor((Date.now() - stats.startTime) / 1000)}s`,
  };
}
