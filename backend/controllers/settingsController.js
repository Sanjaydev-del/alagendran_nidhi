const db = require('../config/db');
const { logAudit } = require('../middleware/auditMiddleware');

exports.getSettings = async (req, res) => {
    try {
        let query = 'SELECT * FROM settings WHERE 1=1';
        let params = [];
        if (req.branchFilter) {
            query += ' AND (branch_id = ? OR branch_id IS NULL)';
            params.push(req.branchFilter);
        }
        
        const [settings] = await db.query(query, params);
        res.json({ success: true, data: settings });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.addSetting = async (req, res) => {
    const { key, value, branch_id } = req.body;
    const finalBranchId = req.user.role === 'admin' ? req.user.branch_id : (branch_id || null);

    try {
        const [existing] = await db.query('SELECT id FROM settings WHERE key = ? AND (branch_id = ? OR (branch_id IS NULL AND ? IS NULL))', [key, finalBranchId, finalBranchId]);
        if (existing.length > 0) return res.status(400).json({ success: false, message: 'Settings key already exists for this branch scope.' });

        const [result] = await db.query(
            'INSERT INTO settings (key, value, branch_id) VALUES (?, ?, ?)',
            [key, JSON.stringify(value), finalBranchId]
        );
        await logAudit(req.user, 'CREATE_SETTING', 'settings', result.insertId, null, { key, value });
        res.json({ success: true, message: 'Setting created', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateSetting = async (req, res) => {
    const { id } = req.params;
    const { value } = req.body;

    try {
        const [existing] = await db.query('SELECT * FROM settings WHERE id = ?', [id]);
        if (existing.length === 0) return res.status(404).json({ success: false, message: 'Setting not found' });
        
        if (req.branchFilter && existing[0].branch_id !== req.branchFilter) {
             return res.status(403).json({ success: false, message: 'Cannot edit global or cross-branch settings' });
        }

        await db.query('UPDATE settings SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [JSON.stringify(value), id]);
        await logAudit(req.user, 'UPDATE_SETTING', 'settings', id, existing[0].value, value);
        res.json({ success: true, message: 'Setting updated' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
