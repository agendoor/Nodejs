const express = require('express');
const router = express.Router();
const accountController = require('../controllers/accountController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { apiLimiter } = require('../middlewares/rateLimiter');
const { auditLog } = require('../middlewares/auditMiddleware');

router.use(verifyToken);
router.use(apiLimiter);

router.get('/', accountController.getAccounts);
router.post('/', auditLog('create', 'account'), accountController.createAccount);
router.post('/transfer', auditLog('transfer', 'account'), accountController.transferFunds);

module.exports = router;
