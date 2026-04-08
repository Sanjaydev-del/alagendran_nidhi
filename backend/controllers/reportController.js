const db = require('../config/db');

exports.getJLReports = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        let query = `
            SELECT l.id, c.name, l.loan_amount, l.interest_rate, l.status, l.created_at, l.closed_at
            FROM loans l
            JOIN customers c ON l.customer_id = c.id
            WHERE 1=1
        `;
        let params = [];
        
        if (req.branchFilter) {
            query += ' AND l.branch_id = ?';
            params.push(req.branchFilter);
        }
        
        if (startDate && endDate) {
            query += ' AND l.created_at BETWEEN ? AND ?';
            params.push(startDate, endDate);
        }

        query += ' ORDER BY l.created_at DESC';
        const [reportData] = await db.query(query, params);
        
        // Structured data-aggregation loops can be extended here
        // Currently returning mapped variables
        res.json({ success: true, data: reportData });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
