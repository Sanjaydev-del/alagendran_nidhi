const jwt = require('jsonwebtoken');
const { hasPermission } = require('../config/roles');

const JWT_SECRET = process.env.JWT_SECRET || 'AlagandraGoldSecure2026Offline';

const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

const verifyRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: `Access denied. Required: ${allowedRoles.join(' or ')}` });
    }
    next();
  };
};

const branchScope = (req, res, next) => {
  if (req.user.role === 'superadmin') {
    const selectedBranch = req.headers['x-branch-id'];
    req.branchFilter = (selectedBranch && selectedBranch !== 'all') ? parseInt(selectedBranch) : null;
  } else {
    if (!req.user.branch_id) {
      return res.status(403).json({ success: false, message: 'User has no branch assigned.' });
    }
    req.branchFilter = req.user.branch_id;
  }
  next();
};

const checkPermission = (module, action) => {
  return (req, res, next) => {
    if (!hasPermission(req.user.role, module, action)) {
      return res.status(403).json({ success: false, message: `You do not have permission to ${action} ${module}.` });
    }
    next();
  };
};

module.exports = { verifyToken, verifyRole, branchScope, checkPermission };
