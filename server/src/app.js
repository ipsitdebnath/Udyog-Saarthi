const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const jobRoutes = require('./routes/jobRoutes');
const aiRoutes = require('./routes/aiRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const reminderRoutes = require('./routes/reminderRoutes');
const assistantRoutes = require('./routes/assistantRoutes');
const learningRoutes = require('./routes/learningRoutes');
const mockTestRoutes = require('./routes/mockTestRoutes');
const coachingRoutes = require('./routes/coachingRoutes');
const supportRoutes = require('./routes/supportRoutes');
const adminRoutes = require('./routes/adminRoutes');
const moderationRoutes = require('./routes/moderationRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const errorHandler = require('./middleware/errorHandler');
const { securityHeaders, rateLimiter } = require('./middleware/security');
const { isConfigured, supabase } = require('./config/database');

const app = express();

// Security and Hardening Middleware
app.use(securityHeaders);
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Apply rate limiting to sensitive endpoints
app.use('/api/auth', rateLimiter({ max: 50, windowMs: 60 * 1000, message: 'Too many login attempts. Please wait 1 minute.' }));
app.use('/api/ai', rateLimiter({ max: 30, windowMs: 60 * 1000, message: 'AI rate limit exceeded. Please wait a moment.' }));

// Request logger
app.use((req, res, next) => {
  if (process.env.NODE_ENV !== 'test') {
    console.log(`[API ${req.method}] ${req.url}`);
  }
  next();
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Udyog Saarthi REST API',
    tagline: 'Every Ability Deserves an Opportunity',
    timestamp: new Date().toISOString(),
    database: isConfigured ? 'supabase_cloud' : 'local_dev_store',
    version: '1.0.0',
    day: 'Day 1: Project Foundation and Candidate Experience',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/assistant', assistantRoutes);
app.use('/api/learning', learningRoutes);
app.use('/api/mock-tests', mockTestRoutes);
app.use('/api/coaching', coachingRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/moderation', moderationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationRoutes);

// 404 Route handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Central Error Handler
app.use(errorHandler);

module.exports = app;
