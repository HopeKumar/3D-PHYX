const rateLimit = require('express-rate-limit');

/**
 * Rate Limiter Middleware for Registration Endpoint
 * Prevents brute-force spam submissions (10 requests per 15 minutes per IP)
 */
const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: 'Rate limit exceeded',
      message: 'Too many registration requests. Please wait 15 minutes before retrying.',
    });
  },
});

module.exports = registrationLimiter;
