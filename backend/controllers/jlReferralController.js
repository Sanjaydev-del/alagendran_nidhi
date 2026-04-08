const db = require('../config/db');
const { logAudit } = require('../middleware/auditMiddleware');

exports.getReferrals = async (req, res) => {
    try {
        let query = `
            SELECT r.*, 
                   ref.name as referrer_name, 
                   referee.name as referee_name,
                   l.loan_amount 
            FROM jl_referrals r
            JOIN customers ref ON r.referrer_id = ref.id
            JOIN customers referee ON r.referee_id = referee.id
            JOIN loans l ON r.loan_id = l.id
            WHERE 1=1
        `;
        let params = [];
        if (req.branchFilter) {
            query += ' AND ref.branch_id = ?';
            params.push(req.branchFilter);
        }
        query += ' ORDER BY r.created_at DESC';
        const [referrals] = await db.query(query, params);
        res.json({ success: true, data: referrals });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.createReferral = async (req, res) => {
    const { referrer_id, referee_id, loan_id, commission_amount } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO jl_referrals (referrer_id, referee_id, loan_id, commission_amount) VALUES (?, ?, ?, ?)',
            [referrer_id, referee_id, loan_id, commission_amount || 0]
        );
        await logAudit(req.user, 'CREATE_REFERRAL', 'jl_referrals', result.insertId, null, { referrer_id, referee_id, loan_id, commission_amount });
        res.json({ success: true, message: 'Referral created', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        await db.query('UPDATE jl_referrals SET status = ? WHERE id = ?', [status, id]);
        await logAudit(req.user, 'UPDATE_REFERRAL_STATUS', 'jl_referrals', id, null, { status });
        res.json({ success: true, message: 'Referral status updated' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
