const express = require('express');
const router = express.Router();
const { verifyToken, branchScope, checkPermission } = require('../middleware/authMiddleware');
const settingsController = require('../controllers/settingsController');

router.use(verifyToken);
router.use(branchScope);

router.get('/', checkPermission('settings', 'view'), settingsController.getSettings);
router.post('/', checkPermission('settings', 'edit'), settingsController.addSetting);
router.put('/:id', checkPermission('settings', 'edit'), settingsController.updateSetting);

module.exports = router;
