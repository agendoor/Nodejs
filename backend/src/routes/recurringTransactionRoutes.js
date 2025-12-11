const express = require('express');
const router = express.Router();
const recurringTransactionController = require('../controllers/recurringTransactionController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { apiLimiter } = require('../middlewares/rateLimiter');
const { auditLog } = require('../middlewares/auditMiddleware');

router.use(verifyToken);
router.use(apiLimiter);

router.post('/', auditLog('create', 'recurring_transaction'), recurringTransactionController.create);
router.get('/', recurringTransactionController.list);
router.get('/:id', recurringTransactionController.getById);
router.put('/:id', auditLog('update', 'recurring_transaction'), recurringTransactionController.update);
router.delete('/:id', auditLog('delete', 'recurring_transaction'), recurringTransactionController.remove);
router.patch('/:id/toggle', auditLog('toggle', 'recurring_transaction'), recurringTransactionController.toggle);

module.exports = router;
