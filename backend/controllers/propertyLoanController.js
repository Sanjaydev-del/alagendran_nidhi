const db = require('../config/db');
const { logAudit } = require('../middleware/auditMiddleware');

exports.getPropertyLoans = async (req, res) => {
    try {
        let query = `
            SELECT pl.*, 
                   pd.address, pd.valuation, pd.doc_type,
                   c.name as customer_name
            FROM property_loans pl
            JOIN property_details pd ON pl.property_id = pd.id
            JOIN customers c ON pd.customer_id = c.id
            WHERE 1=1
        `;
        let params = [];
        if (req.branchFilter) {
            query += ' AND c.branch_id = ?';
            params.push(req.branchFilter);
        }
        query += ' ORDER BY pl.created_at DESC';
        const [loans] = await db.query(query, params);
        res.json({ success: true, data: loans });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.createPropertyLoan = async (req, res) => {
    const { customer_id, address, valuation, doc_type, loan_amount } = req.body;
    try {
        // Step 1: Generate property_details entry
        const [propResult] = await db.query(
            'INSERT INTO property_details (customer_id, address, valuation, doc_type) VALUES (?, ?, ?, ?)',
            [customer_id, address, valuation, doc_type]
        );
        const property_id = propResult.insertId;

        // Step 2: Generate property_loans entry
        const [loanResult] = await db.query(
            'INSERT INTO property_loans (property_id, loan_amount) VALUES (?, ?)',
            [property_id, loan_amount]
        );

        await logAudit(req.user, 'CREATE_PROPERTY_LOAN', 'property_loans', loanResult.insertId, null, { property_id, loan_amount });
        res.json({ success: true, message: 'Property details & Loan step created successfully', id: loanResult.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // pending, approved, rejected
    try {
        await db.query('UPDATE property_loans SET status = ? WHERE id = ?', [status, id]);
        await logAudit(req.user, 'UPDATE_PROPERTY_LOAN_STATUS', 'property_loans', id, null, { status });
        res.json({ success: true, message: 'Property loan status updated' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
