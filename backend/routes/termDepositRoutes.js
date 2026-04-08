const express = require('express');
const router = express.Router();
const { verifyToken, branchScope, checkPermission } = require('../middleware/authMiddleware');
const tdController = require('../controllers/termDepositController');

router.use(verifyToken);
router.use(branchScope);

router.get('/', checkPermission('term_deposits', 'view'), tdController.getDeposits);
router.post('/', checkPermission('term_deposits', 'create'), tdController.createDeposit);
router.put('/:id/close', checkPermission('term_deposits', 'edit'), tdController.closeDeposit);

module.exports = router;
