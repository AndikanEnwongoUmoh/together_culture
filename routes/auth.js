const express  = require('express');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { query, run } = require('../db/connection');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,  // Increase from 20 to 100
  message: { error: 'Too many attempts. Please try again in 15 minutes.' }
});

// POST /api/register
router.post('/register', authLimiter, async (req, res) => {
  const { email, username, password, confirmPassword, gender, interests, role_id } = req.body;

  if (!email || !username || !password)
    return res.status(400).json({ error: 'Email, username, and password are required.' });
  if (password !== confirmPassword)
    return res.status(400).json({ error: 'Passwords do not match.' });
  if (password.length < 6)
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });

  const role        = role_id === '1' ? 'administrator' : 'visitor';
  const status      = role === 'administrator' ? 'pending' : 'approved';
  const interestsStr = Array.isArray(interests) ? interests.join(',') : (interests || '');

  try {
    const existing = await query(
      'SELECT id FROM users WHERE email = ? OR username = ?',
      [email, username]
    );
    if (existing.length > 0)
      return res.status(400).json({ error: 'Email or username already in use.' });

    const hashed = await bcrypt.hash(password, 10);

    await run(
      `INSERT INTO users (email, username, password, gender, interests, role, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
      [email, username, hashed, gender || '', interestsStr, role, status]
    );

    res.json({
      message: role === 'administrator'
        ? 'Admin account created. Awaiting approval.'
        : 'Account created successfully! You can now log in.'
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// POST /api/login
router.post('/login', authLimiter, async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ error: 'Email and password are required.' });

  try {
    const rows = await query(
      `SELECT * FROM users WHERE email = ? AND status = 'approved'`,
      [email]
    );
    const user = rows[0];

    if (!user)
      return res.status(400).json({ error: 'Invalid credentials or account not yet approved.' });

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(400).json({ error: 'Invalid credentials.' });

    const token = jwt.sign(
      { id: user.id, role: user.role, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge:   24 * 60 * 60 * 1000
    });

    const dashboard = user.role === 'administrator' ? '/dashboard.html' : '/userdashboard.html';
    res.json({ message: 'Login successful', dashboard, role: user.role, username: user.username });

  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// POST /admin_register  (admin must be logged in)
router.post('/admin_register', authenticateToken, async (req, res) => {
  const { email, username, password, gender } = req.body;

  if (!email || !username || !password)
    return res.status(400).json({ error: 'All fields are required.' });

  try {
    const hashed = await bcrypt.hash(password, 10);
    await run(
      `INSERT INTO users (email, username, password, gender, role, status, created_at)
       VALUES (?, ?, ?, ?, 'administrator', 'approved', NOW())`,
      [email, username, hashed, gender || '']
    );
    res.json({ message: 'Admin registered successfully.' });
  } catch (err) {
    console.error('Admin register error:', err);
    res.status(500).json({ error: 'Failed to register admin. Email/username may already exist.' });
  }
});

// POST /api/logout
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully.' });
});

// GET /api/me
router.get('/me', authenticateToken, (req, res) => {
  res.json({ id: req.user.id, role: req.user.role, username: req.user.username, email: req.user.email });
});

module.exports = router;
