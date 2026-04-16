require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const path = require('path');

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const memberRoutes = require('./routes/member');

const app = express();

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Rate limiting on auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: { error: 'Too many attempts. Please try again in 15 minutes.' }
});

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Test DB (no auth required)
app.get('/api/test-db', async (req, res) => {
  try {
    const { query } = require('./db/connection');
    await query('SELECT 1');
    res.json({ success: true, message: 'Connected to MySQL Database!' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Routes
app.use('/api', authLimiter, authRoutes);
app.use('/admin_register', authLimiter, authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', memberRoutes);

// Catch-all: serve index for SPA-style nav
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Together Culture server running on port ${PORT}`));
