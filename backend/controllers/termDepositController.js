const db = require('../config/db');
const { logAudit } = require('../middleware/auditMiddleware');

exports.getDeposits = async (req, res) => {
    try {
        let query = `
            SELECT t.*, c.name as customer_name, c.branch_id 
            FROM term_deposits t 
            JOIN customers c ON t.customer_id = c.id
            WHERE 1=1
        `;
        let params = [];
        if (req.branchFilter) {
            query += ' AND c.branch_id = ?';
            params.push(req.branchFilter);
        }
        
        query += ' ORDER BY t.start_date DESC';
        const [deposits] = await db.query(query, params);
        res.json({ success: true, data: deposits });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.createDeposit = async (req, res) => {
    const { customer_id, amount, duration_months, interest_rate } = req.body;
    try {
        const [customer] = await db.query('SELECT branch_id FROM customers WHERE id = ?', [customer_id]);
        if (!customer.length) return res.status(404).json({ success: false, message: 'Customer not found' });
        
        if (req.branchFilter && customer[0].branch_id !== req.branchFilter) {
            return res.status(403).json({ success: false, message: 'Cross-branch creation denied' });
        }

        const payout = parseFloat(amount) + (parseFloat(amount) * (parseFloat(interest_rate) / 100) * (parseInt(duration_months) / 12));
        
        const [result] = await db.query(
            `INSERT INTO term_deposits (customer_id, amount, duration_months, interest_rate, maturity_date) 
             VALUES (?, ?, ?, ?, date('now', '+' || ? || ' months'))`,
            [customer_id, amount, duration_months, interest_rate, duration_months]
        );

        await logAudit(req.user, 'CREATE_TERM_DEPOSIT', 'term_deposits', result.insertId, null, { customer_id, amount, duration_months, expected_payout: payout });
        res.json({ success: true, message: 'Term deposit created', id: result.insertId, expected_payout: payout });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.closeDeposit = async (req, res) => {
    const { id } = req.params;
    try {
        const [deposit] = await db.query(`SELECT t.*, c.branch_id FROM term_deposits t JOIN customers c ON t.customer_id = c.id WHERE t.id = ?`, [id]);
        if (!deposit.length) return res.status(404).json({ success: false, message: 'Deposit not found' });

        if (req.branchFilter && deposit[0].branch_id !== req.branchFilter) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        await db.query('UPDATE term_deposits SET status = ? WHERE id = ?', ['closed', id]);
        await logAudit(req.user, 'CLOSE_TERM_DEPOSIT', 'term_deposits', id, null, null);
        res.json({ success: true, message: 'Term deposit closed successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
