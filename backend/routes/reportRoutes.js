const express = require('express');
const router = express.Router();
const { verifyToken, branchScope, checkPermission } = require('../middleware/authMiddleware');
const reportController = require('../controllers/reportController');

router.use(verifyToken);
router.use(branchScope);

router.get('/jl', checkPermission('jl_reports', 'view'), reportController.getJLReports);

module.exports = router;
