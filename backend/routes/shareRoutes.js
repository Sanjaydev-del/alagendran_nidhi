const express = require('express');
const router = express.Router();
const { verifyToken, branchScope, checkPermission } = require('../middleware/authMiddleware');
const shareController = require('../controllers/shareController');

router.use(verifyToken);
router.use(branchScope);

router.get('/', checkPermission('shares', 'view'), shareController.getAccounts);
router.post('/', checkPermission('shares', 'create'), shareController.createAccount);
router.get('/:id/transactions', checkPermission('shares', 'view'), shareController.getTransactions);
router.post('/:id/transactions', checkPermission('shares', 'create'), shareController.addTransaction);

module.exports = router;
