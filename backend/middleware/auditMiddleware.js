const db = require('../config/db');

const logAudit = async (user, action, module, recordId, oldValues, newValues) => {
  try {
    await db.query(`
      INSERT INTO audit_logs 
        (user_id, role, branch_id, action, module, record_id, old_values, new_values)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      user.id,
      user.role,
      user.branch_id,
      action,
      module,
      recordId,
      oldValues ? JSON.stringify(oldValues) : null,
      newValues ? JSON.stringify(newValues) : null
    ]);
  } catch (err) {
    console.error('Audit log failed:', err); // never crash main flow
  }
};

module.exports = { logAudit };
