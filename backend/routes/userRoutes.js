const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const db = require('../config/db');
const { verifyToken, verifyRole, branchScope } = require('../middleware/authMiddleware');
const { logAudit } = require('../middleware/auditMiddleware');

router.use(verifyToken);

router.get('/', 
  verifyRole(['superadmin', 'admin']), 
  branchScope,
  async (req, res) => {
    try {
      let query = `
        SELECT u.id, u.name, u.email, u.is_active, u.last_login, u.created_at,
               r.name AS role, b.name AS branch_name, b.code AS branch_code
        FROM users u
        JOIN roles r ON u.role_id = r.id
        LEFT JOIN branches b ON u.branch_id = b.id
        WHERE u.deleted_at IS NULL
      `;
      const params = [];

      if (req.branchFilter) {
        query += ' AND u.branch_id = ?';
        params.push(req.branchFilter);
      }

      query += ' ORDER BY u.created_at DESC';

      const [users] = await db.query(query, params);
      return res.json({ success: true, data: users });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Server error.' });
    }
  }
);

router.post('/', 
  verifyRole(['superadmin', 'admin']),
  async (req, res) => {
    const { name, email, password, role, branch_id } = req.body;
    const creator = req.user;

    if (creator.role === 'admin') {
      if (role !== 'user') {
        return res.status(403).json({ success: false, message: 'Admins can only create users.' });
      }
      if (branch_id && parseInt(branch_id) !== creator.branch_id) {
        return res.status(403).json({ success: false, message: 'Admins can only create users in their own branch.' });
      }
    }

    if (creator.role === 'superadmin' && role !== 'superadmin' && !branch_id) {
      return res.status(400).json({ success: false, message: 'Branch ID required for admin/user roles.' });
    }

    try {
      let checkField = 'email';
      let checkVal = email;
      const [existing] = await db.query(
        `SELECT id FROM users WHERE ${checkField} = ? AND deleted_at IS NULL`, 
        [checkVal]
      );

      if (existing.length > 0) {
        return res.status(409).json({ success: false, message: `${checkField} already exists.` });
      }

      const [roleRow] = await db.query('SELECT id FROM roles WHERE name = ?', [role]);
      if (!roleRow.length) {
        return res.status(400).json({ success: false, message: 'Invalid role.' });
      }

      const password_hash = await bcrypt.hash(password, 12);
      const assignedBranch = creator.role === 'admin' ? creator.branch_id : (branch_id || null);

      const [result] = await db.query(`
        INSERT INTO users (name, email, password_hash, role_id, branch_id, created_by)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [name, email, password_hash, roleRow[0].id, assignedBranch, creator.id]);

      await logAudit(creator, 'CREATE_USER', 'users', result.insertId, null, { name, email, role });

      return res.status(201).json({ success: true, message: 'User created successfully.', userId: result.insertId });

    } catch (err) {
      console.error(err);
      return res.status(500).json({ success: false, message: 'Server error.' });
    }
  }
);

router.put('/:id/password', 
  verifyRole(['superadmin', 'admin']),
  async (req, res) => {
    const { id } = req.params;
    const { new_password } = req.body;
    const requester = req.user;

    try {
      const [target] = await db.query(`
        SELECT u.id, u.branch_id, r.name AS role 
        FROM users u JOIN roles r ON u.role_id = r.id 
        WHERE u.id = ? AND u.deleted_at IS NULL
      `, [id]);

      if (!target.length) {
        return res.status(404).json({ success: false, message: 'User not found.' });
      }

      const targetUser = target[0];

      if (requester.role === 'admin') {
        if (targetUser.role !== 'user') {
          return res.status(403).json({ success: false, message: 'Insufficient privileges.' });
        }
        if (targetUser.branch_id !== requester.branch_id) {
          return res.status(403).json({ success: false, message: 'Cross-branch action denied.' });
        }
      }

      const hash = await bcrypt.hash(new_password, 12);
      await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, id]);

      await logAudit(requester, 'RESET_PASSWORD', 'users', id, null, null);

      return res.json({ success: true, message: 'Password reset successfully.' });

    } catch (err) {
      return res.status(500).json({ success: false, message: 'Server error.' });
    }
  }
);

router.delete('/:id', 
  verifyRole(['superadmin']),
  async (req, res) => {
    const { id } = req.params;

    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own account.' });
    }

    try {
      await db.query('UPDATE users SET deleted_at = CURRENT_TIMESTAMP, is_active = 0 WHERE id = ?', [id]);
      await logAudit(req.user, 'DELETE_USER', 'users', id, null, null);
      return res.json({ success: true, message: 'User deactivated successfully.' });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Server error.' });
    }
  }
);

module.exports = router;
