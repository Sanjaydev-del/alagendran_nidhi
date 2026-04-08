const express = require('express');
const db = require('../config/db');
const { verifyToken } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
    try {
        const [customersResult] = await db.query('SELECT COUNT(*) as total FROM customers');
        const [activeLoansResult] = await db.query('SELECT COUNT(*) as total FROM loans WHERE status = "active"');
        const [closedLoansResult] = await db.query('SELECT COUNT(*) as total FROM loans WHERE status = "closed"');
        const [loanAmountResult] = await db.query('SELECT SUM(loan_amount) as total FROM loans WHERE status = "active"');

        res.json({
            totalCustomers: customersResult[0].total || 0,
            activeLoans: activeLoansResult[0].total || 0,
            closedLoans: closedLoansResult[0].total || 0,
            totalLoanAmount: loanAmountResult[0].total || 0
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
