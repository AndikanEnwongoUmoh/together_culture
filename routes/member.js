const express = require('express');
const { query, run } = require('../db/connection');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken);

// GET /api/profile
router.get('/profile', async (req, res) => {
  try {
    const rows = await query(
      `SELECT id, email, username, gender, role, status, interests, created_at FROM users WHERE id = ?`,
      [req.user.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'User not found.' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load profile.' });
  }
});

// PUT /api/profile
router.put('/profile', async (req, res) => {
  const { username, gender, interests } = req.body;
  try {
    await run(
      `UPDATE users SET username = ?, gender = ?, interests = ? WHERE id = ?`,
      [
        username,
        gender || '',
        Array.isArray(interests) ? interests.join(',') : (interests || ''),
        req.user.id
      ]
    );
    res.json({ message: 'Profile updated successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// GET /api/benefits
router.get('/benefits', async (req, res) => {
  try {
    const used   = await query(`SELECT * FROM benefits WHERE user_id = ? AND used = 1`, [req.user.id]);
    const unused = await query(`SELECT * FROM benefits WHERE user_id = ? AND used = 0`, [req.user.id]);
    res.json({ used, unused });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load benefits.' });
  }
});

// GET /api/content
router.get('/content', async (req, res) => {
  try {
    const rows = await query(`SELECT * FROM content_modules ORDER BY created_at DESC`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load content.' });
  }
});

// POST /api/book
router.post('/book', async (req, res) => {
  const { module_id } = req.body;
  if (!module_id) return res.status(400).json({ error: 'module_id is required.' });
  try {
    const exists = await query(
      `SELECT id FROM bookings WHERE user_id = ? AND module_id = ?`,
      [req.user.id, module_id]
    );
    if (exists.length > 0) return res.status(400).json({ error: 'Already booked.' });

    await run(
      `INSERT INTO bookings (user_id, module_id, booked_at) VALUES (?, ?, NOW())`,
      [req.user.id, module_id]
    );
    res.json({ message: 'Booked successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Booking failed.' });
  }
});

// GET /api/bookings
router.get('/bookings', async (req, res) => {
  try {
    const rows = await query(
      `SELECT b.id, b.booked_at, c.title, c.description, c.category
       FROM bookings b
       JOIN content_modules c ON b.module_id = c.id
       WHERE b.user_id = ?
       ORDER BY b.booked_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load bookings.' });
  }
});

module.exports = router;
