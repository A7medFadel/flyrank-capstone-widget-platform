function createRateLimiter({
  windowMs,
  maxRequests,
  keyGenerator,
}) {
  const requests = new Map();

  const interval = setInterval(() => {
    const now = Date.now();

    for (const [key, record] of requests.entries()) {
      if (now - record.startTime >= windowMs) {
        requests.delete(key);
      }
    }
  }, windowMs);

  interval.unref?.();

  return (req, res, next) => {
    const key = keyGenerator(req);

    const now = Date.now();

    let record = requests.get(key);

    if (!record || now - record.startTime >= windowMs) {
      record = {
        startTime: now,
        count: 0,
      };

      requests.set(key, record);
    }

    record.count++;

    if (record.count > maxRequests) {
      return res.status(429).json({
        error: "Too many requests",
        retryAfter: Math.ceil(
          (windowMs - (now - record.startTime)) / 1000
        ),
      });
    }

    next();
  };
}


// Per IP
const submissionIpRateLimit = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 10,

  keyGenerator: (req) => {
    return req.ip;
  },
});


// Per Widget
const submissionWidgetRateLimit = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 30,

  keyGenerator: (req) => {
    return req.body?.publicId || "unknown-widget";
  },
});


module.exports = {
  submissionIpRateLimit,
  submissionWidgetRateLimit,
};