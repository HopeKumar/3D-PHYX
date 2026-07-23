const express = require('express');
const router = express.Router();
const registrationController = require('../controllers/registrationController');
const validateRegistration = require('../middleware/validateRegistration');
const registrationLimiter = require('../middleware/rateLimiter');

/**
 * @route   POST /api/register
 * @desc    Submit registration docket to Google Sheets
 * @access  Public
 */
router.post('/register', registrationLimiter, validateRegistration, registrationController.registerUser);

module.exports = router;
