const db = require('../config/db');
const { logAudit } = require('../middleware/auditMiddleware');

exports.getTransactions = async (req, res) => {
    try {
        const { loan_id } = req.query;
        let query = 'SELECT * FROM jl_transactions WHERE 1=1';
        let params = [];
        if (loan_id) {
            query += ' AND loan_id = ?';
            params.push(loan_id);
        }
        query += ' ORDER BY date DESC';
        const [transactions] = await db.query(query, params);
        res.json({ success: true, data: transactions });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.createTransaction = async (req, res) => {
    const { loan_id, type, amount, remarks } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO jl_transactions (loan_id, type, amount, remarks) VALUES (?, ?, ?, ?)',
            [loan_id, type, amount, remarks]
        );
        await logAudit(req.user, 'CREATE_JL_TRANSACTION', 'jl_transactions', result.insertId, null, { loan_id, type, amount, remarks });
        res.json({ success: true, message: 'Transaction logged successfully', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
