const googleSheetsService = require('../services/googleSheetsService');
const logger = require('../utils/logger');

/**
 * Handles Registration Request
 * POST /api/register
 */
const registerUser = async (req, res, next) => {
  try {
    const registrationData = req.body;
    logger.info('Processing registration request for:', registrationData.email);

    // Forward request to Google Apps Script Service
    const result = await googleSheetsService.postToGoogleSheets(registrationData);

    // Check for duplicate response from Google Apps Script
    if (result && (result.duplicate === true || result.success === false)) {
      logger.warn('Duplicate registration detected for:', registrationData.registerNumber);
      return res.status(409).json({
        success: false,
        message: result.message || 'You have already registered.',
      });
    }

    // Success response
    logger.info('Successfully registered participant:', registrationData.fullName);
    return res.status(200).json({
      success: true,
      message: 'Registration successful! Thank you for registering for 3D PHYX.',
      data: registrationData,
    });
  } catch (error) {
    logger.error('Registration Controller Failure:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again later.',
    });
  }
};

module.exports = {
  registerUser,
};
