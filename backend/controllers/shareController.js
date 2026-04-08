const db = require('../config/db');
const { logAudit } = require('../middleware/auditMiddleware');

exports.getAccounts = async (req, res) => {
    try {
        let query = `
            SELECT s.*, c.name as customer_name, c.branch_id 
            FROM share_accounts s 
            JOIN customers c ON s.customer_id = c.id
            WHERE 1=1
        `;
        let params = [];
        if (req.branchFilter) {
            query += ' AND c.branch_id = ?';
            params.push(req.branchFilter);
        }
        
        const [accounts] = await db.query(query, params);
        res.json({ success: true, data: accounts });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.createAccount = async (req, res) => {
    const { customer_id, share_amount } = req.body;
    try {
        const [customer] = await db.query('SELECT branch_id FROM customers WHERE id = ?', [customer_id]);
        if (!customer.length) return res.status(404).json({ success: false, message: 'Customer not found' });
        
        if (req.branchFilter && customer[0].branch_id !== req.branchFilter) {
            return res.status(403).json({ success: false, message: 'Cannot create account for cross-branch customer' });
        }

        const [result] = await db.query('INSERT INTO share_accounts (customer_id, share_amount) VALUES (?, ?)', [customer_id, share_amount]);
        
        if (share_amount > 0) {
            await db.query('INSERT INTO share_transactions (account_id, type, amount) VALUES (?, ?, ?)', [result.insertId, 'deposit', share_amount]);
        }

        await logAudit(req.user, 'CREATE_SHARE_ACCOUNT', 'shares', result.insertId, null, { customer_id, share_amount });
        res.json({ success: true, message: 'Share account created', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.getTransactions = async (req, res) => {
    try {
        const [transactions] = await db.query('SELECT * FROM share_transactions WHERE account_id = ? ORDER BY date DESC', [req.params.id]);
        res.json({ success: true, data: transactions });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.addTransaction = async (req, res) => {
    const { id } = req.params;
    const { type, amount } = req.body;

    try {
        const [account] = await db.query(`SELECT s.*, c.branch_id FROM share_accounts s JOIN customers c ON s.customer_id = c.id WHERE s.id = ?`, [id]);
        if (!account.length) return res.status(404).json({ success: false, message: 'Account not found' });

        if (req.branchFilter && account[0].branch_id !== req.branchFilter) {
            return res.status(403).json({ success: false, message: 'Access denied to cross-branch account' });
        }

        if (type === 'withdrawal' && account[0].share_amount < amount) {
             return res.status(400).json({ success: false, message: 'Insufficient share balance' });
        }

        const newBalance = type === 'deposit' ? account[0].share_amount + parseFloat(amount) : account[0].share_amount - parseFloat(amount);
        
        await db.query('UPDATE share_accounts SET share_amount = ? WHERE id = ?', [newBalance, id]);
        await db.query('INSERT INTO share_transactions (account_id, type, amount) VALUES (?, ?, ?)', [id, type, amount]);
        
        await logAudit(req.user, 'SHARE_TRANSACTION', 'shares', id, { balance: account[0].share_amount }, { type, amount, new_balance: newBalance });
        res.json({ success: true, message: 'Transaction successful' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
