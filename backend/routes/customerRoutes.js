const express = require('express');
const db = require('../config/db');
const { verifyToken, verifyRole, branchScope, checkPermission } = require('../middleware/authMiddleware');
const { logAudit } = require('../middleware/auditMiddleware');
const router = express.Router();

router.use(verifyToken);
router.use(branchScope);

router.get('/', checkPermission('customers', 'view'), async (req, res) => {
    try {
        let query = 'SELECT * FROM customers WHERE deleted_at IS NULL';
        const params = [];
        
        if (req.branchFilter) {
            query += ' AND branch_id = ?';
            params.push(req.branchFilter);
        }
        
        query += ' ORDER BY created_at DESC';
        const [customers] = await db.query(query, params);
        res.json(customers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get('/search', checkPermission('customers', 'view'), async (req, res) => {
    const { q } = req.query;
    try {
        let query = 'SELECT * FROM customers WHERE deleted_at IS NULL AND (name LIKE ? OR id = ?)';
        const params = [`%${q}%`, q || null];
        
        if (req.branchFilter) {
            query += ' AND branch_id = ?';
            params.push(req.branchFilter);
        }
        
        const [customers] = await db.query(query, params);
        res.json(customers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', checkPermission('customers', 'create'), async (req, res) => {
    const { name, phone, address, photo_url } = req.body;
    const branch_id = req.user.branch_id || 1; // Default to 1 if superadmin doesn't pass one, ideally should come from form
    try {
        const [result] = await db.query(
            'INSERT INTO customers (name, phone, address, photo_url, branch_id) VALUES (?, ?, ?, ?, ?)',
            [name, phone, address, photo_url || null, branch_id]
        );
        await logAudit(req.user, 'CREATE_CUSTOMER', 'customers', result.insertId, null, { name, phone });
        res.json({ id: result.insertId, name, phone, address, photo_url, branch_id });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.put('/:id', checkPermission('customers', 'edit'), async (req, res) => {
    const { id } = req.params;
    const { name, phone, address, photo_url } = req.body;
    try {
        let checkQuery = 'SELECT branch_id FROM customers WHERE id = ?';
        const [existing] = await db.query(checkQuery, [id]);
        
        if (!existing.length) return res.status(404).json({ message: 'Customer not found' });
        
        if (req.branchFilter && existing[0].branch_id !== req.branchFilter) {
            return res.status(403).json({ message: 'Access denied to this branch data' });
        }

        await db.query(
            'UPDATE customers SET name=?, phone=?, address=?, photo_url=? WHERE id=?',
            [name, phone, address, photo_url, id]
        );
        await logAudit(req.user, 'UPDATE_CUSTOMER', 'customers', id, null, { name, phone });
        res.json({ message: 'Customer updated successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.delete('/:id', verifyRole(['superadmin']), checkPermission('customers', 'delete'), async (req, res) => {
    try {
        await db.query('UPDATE customers SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?', [req.params.id]);
        await logAudit(req.user, 'DELETE_CUSTOMER', 'customers', req.params.id, null, null);
        res.json({ message: 'Customer deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
