const express = require('express');
const router = express.Router();
const { verifyToken, branchScope, checkPermission } = require('../middleware/authMiddleware');
const propertyLoanController = require('../controllers/propertyLoanController');

router.use(verifyToken);
router.use(branchScope);

router.get('/', checkPermission('property_loans', 'view'), propertyLoanController.getPropertyLoans);
router.post('/', checkPermission('property_loans', 'create'), propertyLoanController.createPropertyLoan);
router.put('/:id/status', checkPermission('property_loans', 'edit'), propertyLoanController.updateStatus);

module.exports = router;
