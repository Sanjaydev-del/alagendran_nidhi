const express = require('express');
const router = express.Router();
const { verifyToken, checkPermission } = require('../middleware/authMiddleware');
const branchController = require('../controllers/branchController');

router.use(verifyToken);

// All roles view scopes are naturally restricted down inside the controller's logic
router.get('/', checkPermission('branches', 'view'), branchController.getAllBranches);
router.get('/:id', checkPermission('branches', 'view'), branchController.getBranchById);
router.post('/', checkPermission('branches', 'create'), branchController.createBranch);
router.put('/:id', checkPermission('branches', 'edit'), branchController.updateBranch);
router.delete('/:id', checkPermission('branches', 'delete'), branchController.deleteBranch);

module.exports = router;
