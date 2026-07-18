/**
 * In-memory cache with TTL (Time To Live) support
 */
export class TTLCache {
  constructor(defaultTtlMs = 3600000) {
    // default 1 hour
    this._cache = new Map();
    this._defaultTtlMs = defaultTtlMs;
  }

  /**
   * Get value from cache
   * @param {string} key
   * @returns {any|undefined}
   */
  get(key) {
    const entry = this._cache.get(key);
    if (!entry) return undefined;

    if (Date.now() > entry.expiresAt) {
      this._cache.delete(key);
      return undefined;
    }

    return entry.value;
  }

  /**
   * Set value in cache with TTL
   * @param {string} key
   * @param {any} value
   * @param {number} ttlMs - Optional custom TTL in milliseconds
   */
  set(key, value, ttlMs) {
    const expiresAt = Date.now() + (ttlMs ?? this._defaultTtlMs);
    this._cache.set(key, { value, expiresAt });
  }

  /**
   * Check if key exists and is not expired
   * @param {string} key
   * @returns {boolean}
   */
  has(key) {
    const entry = this._cache.get(key);
    if (!entry) return false;

    if (Date.now() > entry.expiresAt) {
      this._cache.delete(key);
      return false;
    }

    return true;
  }

  /**
   * Delete a key from cache
   * @param {string} key
   */
  delete(key) {
    this._cache.delete(key);
  }

  /**
   * Get cache size (only non-expired entries)
   * @returns {number}
   */
  size() {
    this._cleanup();
    return this._cache.size;
  }

  /**
   * Clear all cache entries
   */
  clear() {
    this._cache.clear();
  }

  /**
   * Remove expired entries
   */
  _cleanup() {
    const now = Date.now();
    for (const [key, entry] of this._cache.entries()) {
      if (now > entry.expiresAt) {
        this._cache.delete(key);
      }
    }
  }
}
