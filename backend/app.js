const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const env = require('./config/env');
const logger = require('./utils/logger');
const registrationRoutes = require('./routes/registrationRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// 1. Security Headers with Helmet
app.use(helmet());

// 2. Production Dynamic CORS Configuration
const allowedOrigins = env.allowedOrigins;
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);

      // Check if origin matches allowed localhost, Vercel domain, or configured origins
      const isAllowed =
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app') ||
        origin.includes('localhost') ||
        origin.includes('127.0.0.1');

      if (isAllowed) {
        return callback(null, true);
      } else {
        logger.warn(`CORS blocked request from origin: ${origin}`);
        return callback(new Error('CORS policy rejection: Origin not allowed.'));
      }
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// 3. HTTP Logger
app.use(morgan('dev'));

// 4. Express Body Parser with Malformed JSON Handler
app.use(express.json({ limit: '10kb' }));
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    logger.warn('Rejected malformed JSON payload from client.');
    return res.status(400).json({
      success: false,
      error: 'Malformed JSON',
      message: 'Invalid JSON payload received.',
    });
  }
  next();
});

// 5. Required Health Endpoints
app.get('/', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: '3D PHYX Backend',
  });
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
  });
});

// 6. Mount API Router (/api/register)
app.use('/api', registrationRoutes);

// 7. Global Error Handler
app.use(errorHandler);

// 8. Start Server
const PORT = env.port;
app.listen(PORT, () => {
  logger.info(`3D PHYX Express Server running in [${env.nodeEnv}] mode on port ${PORT}`);
});

module.exports = app;
