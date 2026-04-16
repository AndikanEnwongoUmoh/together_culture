const express = require('express');
const { query, run } = require('../db/connection');
const { authenticateToken, adminOnly } = require('../middleware/auth');

const router = express.Router();
router.use(authenticateToken, adminOnly);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [totalRows]   = await query(`SELECT COUNT(*) AS total   FROM users WHERE status = 'approved'`);
    const [activeRows]  = await query(`SELECT COUNT(*) AS active  FROM users WHERE status = 'approved' AND role != 'administrator'`);
    const [pendingRows] = await query(`SELECT COUNT(*) AS pending FROM users WHERE status = 'pending'`);
    const newUsers      = await query(
      `SELECT username, email, role, created_at FROM users WHERE status = 'approved' ORDER BY created_at DESC LIMIT 10`
    );

    res.json({
      totalMembers:   totalRows.total,
      activeUsers:    activeRows.active,
      pendingUsers:   pendingRows.pending,
      revenue:        83700.98,   // Replace with a real SUM query on a payments table
      conversionRate: 32.8,       // Replace with real calculation
      newUsers
    });
  } catch (err) {
    console.error('Stats error:', err);
    res.status(500).json({ error: 'Failed to load stats.' });
  }
});

// GET /api/admin/members
router.get('/members', async (req, res) => {
  try {
    const rows = await query(
      `SELECT id, email, username, gender, role, status, interests, created_at
       FROM users ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('Members error:', err);
    res.status(500).json({ error: 'Failed to load members.' });
  }
});

// GET /api/admin/pending
router.get('/pending', async (req, res) => {
  try {
    const rows = await query(
      `SELECT id, email, username, gender, role, interests, created_at
       FROM users WHERE status = 'pending' ORDER BY created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load pending users.' });
  }
});

// POST /api/admin/approve
router.post('/approve', async (req, res) => {
  const { userId, role } = req.body;
  if (!userId) return res.status(400).json({ error: 'userId required.' });
  try {
    await run(
      `UPDATE users SET status = 'approved', role = ? WHERE id = ?`,
      [role || 'visitor', userId]
    );
    res.json({ message: 'User approved.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to approve user.' });
  }
});

// POST /api/admin/reject
router.post('/reject', async (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: 'userId required.' });
  try {
    await run(`UPDATE users SET status = 'rejected' WHERE id = ?`, [userId]);
    res.json({ message: 'User rejected.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reject user.' });
  }
});

// DELETE /api/admin/delete/:id
router.delete('/delete/:id', async (req, res) => {
  try {
    await run(`DELETE FROM users WHERE id = ?`, [req.params.id]);
    res.json({ message: 'User deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user.' });
  }
});

// GET /api/admin/content
router.get('/content', async (req, res) => {
  try {
    const rows = await query(`SELECT * FROM content_modules ORDER BY created_at DESC`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to load content.' });
  }
});

// POST /api/admin/content
router.post('/content', async (req, res) => {
  const { title, description, category } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required.' });
  try {
    await run(
      `INSERT INTO content_modules (title, description, category, created_at) VALUES (?, ?, ?, NOW())`,
      [title, description || '', category || 'General']
    );
    res.json({ message: 'Content module created.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create content.' });
  }
});

module.exports = router;
