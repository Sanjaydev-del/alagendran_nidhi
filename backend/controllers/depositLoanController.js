const db = require('../config/db');
const { logAudit } = require('../middleware/auditMiddleware');

exports.getDepositLoans = async (req, res) => {
    try {
        let query = `
            SELECT dl.*, 
                   c.name as customer_name,
                   td.amount as fd_amount
            FROM deposit_loans dl
            JOIN customers c ON dl.customer_id = c.id
            JOIN term_deposits td ON dl.fd_id = td.id
            WHERE 1=1
        `;
        let params = [];
        if (req.branchFilter) {
            query += ' AND c.branch_id = ?';
            params.push(req.branchFilter);
        }
        query += ' ORDER BY dl.created_at DESC';
        const [loans] = await db.query(query, params);
        res.json({ success: true, data: loans });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.createDepositLoan = async (req, res) => {
    const { fd_id, customer_id, loan_amount, tenure } = req.body;
    try {
        const [fd] = await db.query('SELECT amount FROM term_deposits WHERE id = ? AND customer_id = ?', [fd_id, customer_id]);
        if (!fd.length) return res.status(404).json({ success: false, message: 'Term deposit not found' });
        
        const maxLoan = fd[0].amount * 0.8;
        if (parseFloat(loan_amount) > maxLoan) {
            return res.status(400).json({ success: false, message: `Loan amount exceeds 80% maximum boundary limit of ${maxLoan}` });
        }

        const emi_amount = parseFloat(loan_amount) / parseInt(tenure); // Simple flat calculation for demo

        const [result] = await db.query(
            'INSERT INTO deposit_loans (fd_id, customer_id, loan_amount, emi_amount, tenure) VALUES (?, ?, ?, ?, ?)',
            [fd_id, customer_id, loan_amount, emi_amount, tenure]
        );
        
        await logAudit(req.user, 'CREATE_DEPOSIT_LOAN', 'deposit_loans', result.insertId, null, { fd_id, customer_id, loan_amount });
        res.json({ success: true, message: 'Deposit Loan created', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.renewDepositLoan = async (req, res) => {
    const { id } = req.params; // dl_id
    const { new_end_date, revised_interest } = req.body;
    try {
        const [dl] = await db.query('SELECT created_at FROM deposit_loans WHERE id = ?', [id]);
        if (!dl.length) return res.status(404).json({ success: false, message: 'Loan not found' });
        
        const old_end_date = dl[0].created_at; // Simplified

        const [result] = await db.query(
            'INSERT INTO dl_renewals (loan_id, old_end_date, new_end_date, revised_interest) VALUES (?, ?, ?, ?)',
            [id, old_end_date, new_end_date, revised_interest]
        );

        await logAudit(req.user, 'RENEW_DEPOSIT_LOAN', 'dl_renewals', result.insertId, null, { loan_id: id, new_end_date });
        res.json({ success: true, message: 'Deposit loan renewed successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
