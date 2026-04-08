const express = require('express');
const router = express.Router();
const { verifyToken, branchScope, checkPermission } = require('../middleware/authMiddleware');
const jlReferralController = require('../controllers/jlReferralController');

router.use(verifyToken);
router.use(branchScope);

router.get('/', checkPermission('jl_referrals', 'view'), jlReferralController.getReferrals);
router.post('/', checkPermission('jl_referrals', 'create'), jlReferralController.createReferral);
router.put('/:id/status', checkPermission('jl_referrals', 'edit'), jlReferralController.updateStatus);

module.exports = router;
