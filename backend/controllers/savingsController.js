const db = require('../config/db');
const { logAudit } = require('../middleware/auditMiddleware');

exports.getAccounts = async (req, res) => {
    try {
        let query = `
            SELECT s.*, c.name as customer_name, c.branch_id 
            FROM savings_accounts s 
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
    const { account_no, customer_id, initial_deposit } = req.body;
    try {
        const [customer] = await db.query('SELECT branch_id FROM customers WHERE id = ?', [customer_id]);
        if (!customer.length) return res.status(404).json({ success: false, message: 'Customer not found' });
        
        if (req.branchFilter && customer[0].branch_id !== req.branchFilter) {
            return res.status(403).json({ success: false, message: 'Cross-branch manipulation denied' });
        }

        const deposit = parseFloat(initial_deposit) || 0;
        await db.query('INSERT INTO savings_accounts (account_no, customer_id, balance) VALUES (?, ?, ?)', [account_no, customer_id, deposit]);
        
        if (deposit > 0) {
            await db.query('INSERT INTO savings_ledger (account_no, type, amount, balance_after) VALUES (?, ?, ?, ?)', 
                [account_no, 'deposit', deposit, deposit]
            );
        }

        await logAudit(req.user, 'CREATE_SAVINGS_ACCOUNT', 'savings', null, null, { account_no, customer_id, balance: deposit });
        res.json({ success: true, message: 'Savings account created' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.getLedger = async (req, res) => {
    try {
        const [ledger] = await db.query('SELECT * FROM savings_ledger WHERE account_no = ? ORDER BY date DESC', [req.params.account_no]);
        res.json({ success: true, data: ledger });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.addTransaction = async (req, res) => {
    const { account_no } = req.params;
    const { type, amount } = req.body; // 'deposit', 'withdrawal', 'interest'

    try {
        const [account] = await db.query(`SELECT s.*, c.branch_id FROM savings_accounts s JOIN customers c ON s.customer_id = c.id WHERE s.account_no = ?`, [account_no]);
        if (!account.length) return res.status(404).json({ success: false, message: 'Account not found' });

        if (req.branchFilter && account[0].branch_id !== req.branchFilter) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        const parsedAmount = parseFloat(amount);
        if (type === 'withdrawal' && account[0].balance < parsedAmount) {
             return res.status(400).json({ success: false, message: 'Insufficient balance' });
        }

        const newBalance = (type === 'deposit' || type === 'interest') ? account[0].balance + parsedAmount : account[0].balance - parsedAmount;
        
        await db.query('UPDATE savings_accounts SET balance = ? WHERE account_no = ?', [newBalance, account_no]);
        await db.query('INSERT INTO savings_ledger (account_no, type, amount, balance_after) VALUES (?, ?, ?, ?)', [account_no, type, parsedAmount, newBalance]);
        
        await logAudit(req.user, 'SAVINGS_TRANSACTION', 'savings', null, { balance: account[0].balance }, { type, amount, new_balance: newBalance, account_no });
        res.json({ success: true, message: 'Transaction successful' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
