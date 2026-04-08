const db = require('../config/db');

exports.getAllBranches = async (req, res) => {
    try {
        let query = 'SELECT * FROM branches WHERE deleted_at IS NULL';
        let params = [];
        
        // Admin restriction check:
        // Admin user only accesses their assigned branch ID natively mapped through middleware.
        if (req.user && req.user.role === 'admin') {
            query += ' AND id = ?';
            params.push(req.branchFilter || req.user.branch_id);
        }
        
        query += ' ORDER BY id ASC';
        const [branches] = await db.query(query, params);
        res.json({ success: true, data: branches });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.getBranchById = async (req, res) => {
    try {
        const { id } = req.params;
        const [branch] = await db.query('SELECT * FROM branches WHERE id = ? AND deleted_at IS NULL', [id]);
        if (!branch.length) return res.status(404).json({ success: false, message: 'Branch not found' });
        res.json({ success: true, data: branch[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.createBranch = async (req, res) => {
    const { name, address, phone, email, city, state } = req.body;
    try {
        // Validation rules
        if (!name) return res.status(400).json({ success: false, message: 'Branch name is required' });
        if (phone && !/^\d{10,15}$/.test(phone)) return res.status(400).json({ success: false, message: 'Phone must be numeric and 10-15 digits' });
        if (email && !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ success: false, message: 'Valid email format required' });

        const [existing] = await db.query('SELECT id FROM branches WHERE name = ? OR email = ?', [name, email]);
        if (existing.length) return res.status(400).json({ success: false, message: 'Branch name or email already exists' });

        const [result] = await db.query(
            'INSERT INTO branches (name, address, phone, email, city, state) VALUES (?, ?, ?, ?, ?, ?)',
            [name, address, phone, email, city, state]
        );
        res.json({ success: true, message: 'Branch created successfully', id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateBranch = async (req, res) => {
    const { id } = req.params;
    const { name, address, phone, email, city, state, is_active } = req.body;
    try {
        // Validation rules
        if (phone && !/^\d{10,15}$/.test(phone)) return res.status(400).json({ success: false, message: 'Phone must be numeric and 10-15 digits' });
        if (email && !/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ success: false, message: 'Valid email format required' });

        // Update Mapping
        await db.query(
            'UPDATE branches SET name=?, address=?, phone=?, email=?, city=?, state=?, is_active=? WHERE id=?',
            [name, address, phone, email, city, state, is_active !== undefined ? is_active : 1, id]
        );
        res.json({ success: true, message: 'Branch updated successfully' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.deleteBranch = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('UPDATE branches SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?', [id]);
        res.json({ success: true, message: 'Branch softly deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
