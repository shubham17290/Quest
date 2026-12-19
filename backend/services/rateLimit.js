const stores = new Set();

function createRateLimiter(options = {}) {
  const {
    windowMs = 15 * 60 * 1000,
    max = 10,
    blockMs = windowMs,
    cleanupIntervalMs = Math.min(windowMs, 5 * 60 * 1000),
    maxKeys = 5000,
    name = "rate-limit",
  } = options;

  const entries = new Map();

  function cleanup(now = Date.now()) {
    for (const [key, entry] of entries) {
      const blockedUntil = entry.blockedUntil || 0;
      const windowEnd = entry.windowStart + windowMs;
      if (blockedUntil <= now && windowEnd <= now) {
        entries.delete(key);
      }
    }
    // Hard cap to prevent unbounded growth.
    if (entries.size > maxKeys) {
      const oldestFirst = [...entries.entries()].sort((a, b) => (a[1].lastSeen || 0) - (b[1].lastSeen || 0));
      const removeCount = entries.size - maxKeys;
      for (let i = 0; i < removeCount; i += 1) {
        entries.delete(oldestFirst[i][0]);
      }
    }
  }

  const timer = setInterval(() => cleanup(), cleanupIntervalMs);
  if (timer.unref) timer.unref();

  const limiter = {
    name,
    windowMs,
    max,
    blockMs,
    check(key, now = Date.now()) {
      if (!key) return { allowed: true, retryAfterSeconds: 0, remaining: max };
      const entry = entries.get(key);
      if (!entry) return { allowed: true, retryAfterSeconds: 0, remaining: max };

      if (entry.blockedUntil && entry.blockedUntil > now) {
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((entry.blockedUntil - now) / 1000)),
          remaining: 0,
        };
      }

      if (now - entry.windowStart >= windowMs) {
        entries.delete(key);
        return { allowed: true, retryAfterSeconds: 0, remaining: max };
      }

      const remaining = Math.max(0, max - entry.count);
      if (entry.count >= max) {
        const retryAfterMs = Math.max(entry.blockedUntil || 0, entry.windowStart + windowMs) - now;
        return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)), remaining: 0 };
      }
      return { allowed: true, retryAfterSeconds: 0, remaining };
    },
    consume(key, now = Date.now()) {
      if (!key) return { allowed: true, retryAfterSeconds: 0, remaining: max };
      let entry = entries.get(key);
      if (!entry || now - entry.windowStart >= windowMs) {
        entry = { count: 0, windowStart: now, blockedUntil: 0, lastSeen: now };
      }
      if (entry.blockedUntil && entry.blockedUntil > now) {
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((entry.blockedUntil - now) / 1000)),
          remaining: 0,
        };
      }
      if (entry.count >= max) {
        entry.blockedUntil = Math.max(entry.blockedUntil || 0, now + blockMs);
        entry.lastSeen = now;
        entries.set(key, entry);
        return {
          allowed: false,
          retryAfterSeconds: Math.max(1, Math.ceil((entry.blockedUntil - now) / 1000)),
          remaining: 0,
        };
      }
      entry.count += 1;
      entry.lastSeen = now;
      if (entry.count >= max) {
        entry.blockedUntil = now + blockMs;
      }
      entries.set(key, entry);
      // Lazy cleanup occasionally
      if (entries.size > maxKeys) cleanup(now);
      return {
        allowed: true,
        retryAfterSeconds: 0,
        remaining: Math.max(0, max - entry.count),
      };
    },
    reset(key) {
      if (key) entries.delete(key);
    },
    cleanup,
    _entries: entries,
    _timer: timer,
  };

  stores.add(limiter);
  return limiter;
}

module.exports = { createRateLimiter };
