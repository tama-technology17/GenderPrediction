/**
 * Simple async mutex for preventing race conditions
 */
export class Mutex {
  constructor() {
    this._queue = [];
    this._locked = false;
  }

  async acquire() {
    return new Promise((resolve) => {
      if (!this._locked) {
        this._locked = true;
        resolve();
      } else {
        this._queue.push(resolve);
      }
    });
  }

  release() {
    if (this._queue.length > 0) {
      const next = this._queue.shift();
      next();
    } else {
      this._locked = false;
    }
  }
}

/**
 * Run function with mutex lock
 * @param {Mutex} mutex
 * @param {Function} fn
 * @returns {Promise<any>}
 */
export async function withMutex(mutex, fn) {
  await mutex.acquire();
  try {
    return await fn();
  } finally {
    mutex.release();
  }
}
