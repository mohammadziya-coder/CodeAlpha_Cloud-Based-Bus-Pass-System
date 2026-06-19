// ============================================
// Cloud-Based Bus Pass System — Express Server
// CodeAlpha Cloud Computing Internship
// ============================================

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// ──────────────────────────────────────
// Connect to MongoDB Atlas
// ──────────────────────────────────────
connectDB();

// ──────────────────────────────────────
// Global Middleware
// ──────────────────────────────────────

// Security headers
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Request logging
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting — prevent brute force / DDoS
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,                  // max 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests, please try again after 15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false
});
app.use('/api/', limiter);

// Stricter rate limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again after 15 minutes'
  }
});
app.use('/api/auth/', authLimiter);

// ──────────────────────────────────────
// Health Check Endpoint
// ──────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Cloud Bus Pass System API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0'
  });
});

// Friendly Landing Page for root URL
app.get('/', (req, res) => {
  res.send(`
    <html>
      <head>
        <title>Cloud Bus Pass System API</title>
        <style>
          body { 
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            background: #0b0f19;
            color: #f1f5f9;
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100vh;
            margin: 0;
          }
          .card {
            background: #111827;
            padding: 3rem;
            border-radius: 12px;
            border: 1px solid #1f2937;
            max-width: 500px;
            text-align: center;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.5);
          }
          h1 {
            color: #38bdf8;
            margin-top: 0;
            font-size: 2rem;
            margin-bottom: 1rem;
          }
          p {
            color: #9ca3af;
            line-height: 1.6;
            margin-bottom: 1.5rem;
          }
          .btn {
            display: inline-block;
            background: #38bdf8;
            color: #0b0f19;
            padding: 0.75rem 1.5rem;
            border-radius: 6px;
            text-decoration: none;
            font-weight: 600;
            transition: background 0.2s;
          }
          .btn:hover {
            background: #0ea5e9;
          }
          .link-group {
            margin-top: 1.5rem;
            font-size: 0.875rem;
          }
          .link-group a {
            color: #9ca3af;
            text-decoration: underline;
          }
          .link-group a:hover {
            color: #38bdf8;
          }
        </style>
      </head>
      <body>
        <div class="card">
          <h1>🚌 Cloud Bus Pass System API</h1>
          <p>The backend API server is running successfully and connected to MongoDB Atlas!</p>
          <a class="btn" href="http://localhost:5173" target="_blank">Go to Frontend App (Port 5173)</a>
          <div class="link-group">
            <a href="/api/health">Check API Health Status</a>
          </div>
        </div>
      </body>
    </html>
  `);
});

// ──────────────────────────────────────
// API Routes
// ──────────────────────────────────────
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/passes', require('./routes/passes'));
app.use('/api/routes', require('./routes/routes'));
app.use('/api/pricing', require('./routes/pricing'));
app.use('/api/admin', require('./routes/admin'));

// ──────────────────────────────────────
// 404 Handler
// ──────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// ──────────────────────────────────────
// Global Error Handler
// ──────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Server Error:', err.stack);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: messages
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      success: false,
      message: `Duplicate value for ${field}. This ${field} already exists.`
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token expired'
    });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// ──────────────────────────────────────
// Start Server
// ──────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚌 Cloud Bus Pass System API`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   Server running on port ${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health\n`);
});

module.exports = app;
