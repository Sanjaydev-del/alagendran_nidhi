const express = require('express');
const router = express.Router();
const { verifyToken, branchScope, checkPermission } = require('../middleware/authMiddleware');
const depositLoanController = require('../controllers/depositLoanController');

router.use(verifyToken);
router.use(branchScope);

router.get('/', checkPermission('deposit_loans', 'view'), depositLoanController.getDepositLoans);
router.post('/', checkPermission('deposit_loans', 'create'), depositLoanController.createDepositLoan);
router.post('/:id/renew', checkPermission('dl_renewals', 'create'), depositLoanController.renewDepositLoan);

module.exports = router;
