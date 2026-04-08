const express = require('express');
const router = express.Router();
const { verifyToken, branchScope, checkPermission } = require('../middleware/authMiddleware');
const voucherController = require('../controllers/voucherController');

router.use(verifyToken);
router.use(branchScope);

router.get('/', checkPermission('vouchers', 'view'), voucherController.getVouchers);
router.post('/', checkPermission('vouchers', 'create'), voucherController.createVoucher);

module.exports = router;
