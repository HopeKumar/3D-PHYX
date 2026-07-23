const axios = require('axios');
const env = require('../config/env');
const logger = require('../utils/logger');

/**
 * Service to communicate securely with Google Apps Script Web API
 */
const postToGoogleSheets = async (registrationData) => {
  const scriptUrl = env.googleAppsScriptUrl;

  if (!scriptUrl) {
    logger.warn('GOOGLE_APPS_SCRIPT_URL environment variable is missing.');
    // Simulated development mode fallback if URL is placeholder
    if (env.nodeEnv === 'development' && scriptUrl.includes('EXAMPLE')) {
      logger.info('Running in Development Mock Mode for Google Apps Script');
      return { success: true, mock: true };
    }
    throw new Error('Google Apps Script URL is not configured on the server.');
  }

  try {
    logger.info('Forwarding payload to Google Apps Script URL...');

    // Google Apps Script Web Apps follow HTTP 302 redirects to googleusercontent.com
    const response = await axios.post(scriptUrl, registrationData, {
      headers: { 'Content-Type': 'application/json' },
      maxRedirects: 5,
      timeout: 12000,
    });

    logger.info('Google Apps Script Response Status:', response.status);
    logger.info('Google Apps Script Response Data:', response.data);

    return response.data;
  } catch (error) {
    logger.error('Error communicating with Google Apps Script API:', error.message);
    
    // If Axios followed redirect or returned HTML error
    if (error.response) {
      logger.error('Error Response Body:', error.response.data);
    }
    throw new Error('Failed to submit registration data to Google Sheets database.');
  }
};

module.exports = {
  postToGoogleSheets,
};
