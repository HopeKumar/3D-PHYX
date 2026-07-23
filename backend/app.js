const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const env = require('./config/env');
const logger = require('./utils/logger');
const registrationRoutes = require('./routes/registrationRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// 1. Security Middleware
app.use(helmet());
app.use(cors({
  origin: '*', // Allow requests from local frontend during development/production
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// 2. HTTP Request Logger
app.use(morgan('dev'));

// 3. Body Parser Middleware with malformed JSON protection
app.use(express.json({ limit: '10kb' }));
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    logger.warn('Rejected malformed JSON payload from client.');
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload received.',
    });
  }
  next();
});

// 4. API Routes
app.use('/api', registrationRoutes);

// 5. Health Check Route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date() });
});

// 6. Global Error Handling Middleware
app.use(errorHandler);

// 7. Start Server
const PORT = env.port;
app.listen(PORT, () => {
  logger.info(`3D PHYX Express Server running in [${env.nodeEnv}] mode on port ${PORT}`);
});

module.exports = app;
