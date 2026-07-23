const rateLimit = require('express-rate-limit');

/**
 * Rate limiting middleware to prevent brute-force double submissions
 * Limits requests to 5 per 15 minutes per IP
 */
const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many registration attempts from this IP. Please try again after 15 minutes.',
  },
});

module.exports = registrationLimiter;
