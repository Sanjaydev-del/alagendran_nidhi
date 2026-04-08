const express = require('express');
const db = require('../config/db');
const { verifyToken, verifyRole, branchScope, checkPermission } = require('../middleware/authMiddleware');
const { logAudit } = require('../middleware/auditMiddleware');
const router = express.Router();

router.use(verifyToken);
router.use(branchScope);

router.get('/', checkPermission('loans', 'view'), async (req, res) => {
    try {
        let query = `
            SELECT l.*, c.name as customer_name, c.phone as customer_phone 
            FROM loans l 
            JOIN customers c ON l.customer_id = c.id
            WHERE 1=1
        `;
        const params = [];
        
        if (req.branchFilter) {
            query += ' AND l.branch_id = ?';
            params.push(req.branchFilter);
        }
        
        query += ' ORDER BY l.created_at DESC';
        const [loans] = await db.query(query, params);
        res.json(loans);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get('/:id', checkPermission('loans', 'view'), async (req, res) => {
    try {
        let query = `
            SELECT l.*, c.name, c.phone, c.address, c.photo_url 
            FROM loans l 
            JOIN customers c ON l.customer_id = c.id 
            WHERE l.id = ?
        `;
        const params = [req.params.id];
        
        if (req.branchFilter) {
            query += ' AND l.branch_id = ?';
            params.push(req.branchFilter);
        }

        const [loans] = await db.query(query, params);
        if (loans.length === 0) return res.status(404).json({ message: 'Loan not found or access denied' });
        
        const [emiReceipts] = await db.query('SELECT * FROM emi_receipts WHERE loan_id = ? ORDER BY payment_date DESC', [req.params.id]);
        
        res.json({ ...loans[0], emi_receipts: emiReceipts });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', checkPermission('loans', 'create'), async (req, res) => {
    const { customer_id, jewel_weight, gold_rate_per_gram, net_weight, loan_amount, interest_rate } = req.body;
    const branch_id = req.user.branch_id || 1;
    try {
        const [result] = await db.query(
            `INSERT INTO loans 
            (customer_id, branch_id, jewel_weight, gold_rate_per_gram, net_weight, loan_amount, interest_rate) 
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [customer_id, branch_id, jewel_weight, gold_rate_per_gram, net_weight, loan_amount, interest_rate || 1.5]
        );
        await logAudit(req.user, 'CREATE_LOAN', 'loans', result.insertId, null, { customer_id, loan_amount });
        res.json({ message: 'Loan created successfully', id: result.insertId });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/emi', checkPermission('loans', 'create'), async (req, res) => {
    const { loan_id, amount_paid } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO emi_receipts (loan_id, amount_paid) VALUES (?, ?)',
            [loan_id, amount_paid]
        );
        await logAudit(req.user, 'CREATE_EMI', 'loans', loan_id, null, { amount_paid });
        res.json({ message: 'EMI recorded successfully', id: result.insertId });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/close', checkPermission('loans', 'edit'), async (req, res) => {
    const { loan_id } = req.body;
    try {
        await db.query(
            'UPDATE loans SET status = "closed", closed_at = CURRENT_TIMESTAMP WHERE id = ?',
            [loan_id]
        );
        await logAudit(req.user, 'CLOSE_LOAN', 'loans', loan_id, null, null);
        res.json({ message: 'Loan closed successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
