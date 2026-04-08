const express = require('express');
const router = express.Router();
const { verifyToken, checkPermission } = require('../middleware/authMiddleware');
const jlTransactionController = require('../controllers/jlTransactionController');

router.use(verifyToken);

router.get('/', checkPermission('jl_transactions', 'view'), jlTransactionController.getTransactions);
router.post('/', checkPermission('jl_transactions', 'create'), jlTransactionController.createTransaction);

module.exports = router;
