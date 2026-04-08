const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'AlagandraGoldSecure2026Offline';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many login attempts. Try after 15 minutes.' }
});

router.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password required.' });
  }

  try {
    const [rows] = await db.query(`
      SELECT 
        u.id, u.name, u.email, u.password_hash, u.is_active, u.branch_id,
        r.name AS role, r.level AS role_level,
        b.name AS branch_name, b.code AS branch_code
      FROM users u
      JOIN roles r ON u.role_id = r.id
      LEFT JOIN branches b ON u.branch_id = b.id
      WHERE u.email = ? AND u.deleted_at IS NULL
    `, [email]);

    const user = rows[0];

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    if (!user.is_active) {
      return res.status(403).json({ success: false, message: 'Account is deactivated.' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const payload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      role_level: user.role_level,
      branch_id: user.branch_id,
      branch_name: user.branch_name,
      branch_code: user.branch_code
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' });

    await db.query('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);

    return res.json({ 
      success: true, 
      token,
      user: payload
    });

  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Server error.' });
  }
});

router.post('/logout', (req, res) => {
  return res.json({ success: true, message: 'Logged out.' });
});

module.exports = router;
