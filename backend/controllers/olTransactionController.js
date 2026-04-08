const db = require('../config/db');
const { logAudit } = require('../middleware/auditMiddleware');

exports.getOLTransactions = async (req, res) => {
    try {
        let query = `
            SELECT olt.*, c.name as customer_name 
            FROM ol_transactions olt
            JOIN customers c ON olt.customer_id = c.id
            WHERE 1=1
        `;
        let params = [];
        if (req.branchFilter) {
            query += ' AND c.branch_id = ?';
            params.push(req.branchFilter);
        }
        query += ' ORDER BY olt.date DESC';
        const [transactions] = await db.query(query, params);
        res.json({ success: true, data: transactions });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.createOLTransaction = async (req, res) => {
    const { loan_type, customer_id, amount, type, remarks } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO ol_transactions (loan_type, customer_id, amount, type, remarks) VALUES (?, ?, ?, ?, ?)',
            [loan_type, customer_id, amount, type, remarks]
        );
        await logAudit(req.user, 'CREATE_OL_TRANSACTION', 'ol_transactions', result.insertId, null, { loan_type, customer_id, amount, type, remarks });
        res.json({ success: true, message: 'Other Loan transaction created successfully', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
