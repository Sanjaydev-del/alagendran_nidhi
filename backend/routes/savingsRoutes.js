const express = require('express');
const router = express.Router();
const { verifyToken, branchScope, checkPermission } = require('../middleware/authMiddleware');
const savingsController = require('../controllers/savingsController');

router.use(verifyToken);
router.use(branchScope);

router.get('/', checkPermission('savings', 'view'), savingsController.getAccounts);
router.post('/', checkPermission('savings', 'create'), savingsController.createAccount);
router.get('/:account_no/ledger', checkPermission('savings', 'view'), savingsController.getLedger);
router.post('/:account_no/transactions', checkPermission('savings', 'create'), savingsController.addTransaction);

module.exports = router;
