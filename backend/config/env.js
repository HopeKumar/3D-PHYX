const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  googleAppsScriptUrl: process.env.GOOGLE_APPS_SCRIPT_URL || '',
  allowedOrigins: process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim())
    : ['http://localhost:3000', 'http://127.0.0.1:3000'],
};

// Production fail-fast verification
if (config.nodeEnv === 'production' && (!config.googleAppsScriptUrl || config.googleAppsScriptUrl.includes('EXAMPLE'))) {
  console.error('\n[FATAL ERROR] GOOGLE_APPS_SCRIPT_URL is missing or unconfigured in production environment!');
  console.error('Please configure GOOGLE_APPS_SCRIPT_URL in your Railway Environment Variables.\n');
  process.exit(1);
}

module.exports = config;
