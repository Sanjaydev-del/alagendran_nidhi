const express = require('express');
const router = express.Router();
const { verifyToken, branchScope, checkPermission } = require('../middleware/authMiddleware');
const olTransactionController = require('../controllers/olTransactionController');

router.use(verifyToken);
router.use(branchScope);

router.get('/', checkPermission('ol_transactions', 'view'), olTransactionController.getOLTransactions);
router.post('/', checkPermission('ol_transactions', 'create'), olTransactionController.createOLTransaction);

module.exports = router;
