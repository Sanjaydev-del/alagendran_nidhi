const db = require('../config/db');
const { logAudit } = require('../middleware/auditMiddleware');

exports.getVouchers = async (req, res) => {
    try {
        let query = `
            SELECT v.*, u.name as creator_name, u.branch_id 
            FROM vouchers v 
            JOIN users u ON v.created_by = u.id
            WHERE 1=1
        `;
        let params = [];
        if (req.branchFilter) {
            query += ' AND u.branch_id = ?';
            params.push(req.branchFilter);
        }
        
        query += ' ORDER BY v.date DESC';
        const [vouchers] = await db.query(query, params);
        res.json({ success: true, data: vouchers });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.createVoucher = async (req, res) => {
    const { type, amount, narration } = req.body;
    try {
        // Auto-generate voucher_no: VN-YYYYMMDD-ID
        const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const suffix = String(Math.floor(Math.random() * 10000)).padStart(4, '0');
        const voucher_no = `VN-${dateStr}-${suffix}`;

        const [result] = await db.query(
            'INSERT INTO vouchers (voucher_no, type, amount, narration, created_by) VALUES (?, ?, ?, ?, ?)',
            [voucher_no, type, amount, narration, req.user.id]
        );

        await logAudit(req.user, 'CREATE_VOUCHER', 'vouchers', result.insertId, null, { voucher_no, type, amount });
        res.json({ success: true, message: 'Voucher created', id: result.insertId, voucher_no });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
