const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { apiLimiter } = require('../middlewares/rateLimiter');
const { auditLog } = require('../middlewares/auditMiddleware');

router.use(verifyToken);
router.use(apiLimiter);

router.post('/auto', auditLog('create', 'transaction'), transactionController.createAutoTransaction);

router.put('/:transactionId/confirm', auditLog('confirm', 'transaction'), transactionController.confirmTransaction);

router.get('/', transactionController.getTransactions);

router.delete('/:transactionId', auditLog('delete', 'transaction'), transactionController.deleteTransaction);

module.exports = router;
