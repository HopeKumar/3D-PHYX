const googleSheetsService = require('../services/googleSheetsService');
const logger = require('../utils/logger');

/**
 * Controller for Registration Endpoint
 * POST /api/register
 */
const registerUser = async (req, res, next) => {
  try {
    const registrationData = req.body;
    logger.info('Processing registration request for:', registrationData.email);

    // Communicate with Google Apps Script Web App
    const result = await googleSheetsService.postToGoogleSheets(registrationData);

    // Check for duplicate response from Google Apps Script
    if (result && (result.duplicate === true || (result.success === false && result.message && result.message.includes('already registered')))) {
      logger.warn('Duplicate registration detected for:', registrationData.registerNumber);
      return res.status(409).json({
        success: false,
        error: 'Duplicate registration',
        message: result.message || 'You have already registered.',
      });
    }

    if (result && result.success === false) {
      logger.error('Google Apps Script rejection:', result.message);
      return res.status(500).json({
        success: false,
        error: 'Google Sheets unavailable',
        message: result.message || 'Google Sheets database unavailable. Please try again later.',
      });
    }

    // Success Response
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
      error: 'Google Sheets unavailable',
      message: 'Google Sheets database unavailable. Please try again later.',
    });
  }
};

module.exports = {
  registerUser,
};
