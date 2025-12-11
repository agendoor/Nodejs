const express = require('express');
const router = express.Router();
const whatsappController = require('../controllers/whatsappController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { whatsappLimiter } = require('../middlewares/rateLimiter');
const { auditLog } = require('../middlewares/auditMiddleware');

router.get('/meta/webhook', whatsappController.handleMetaWebhook);
router.post('/meta/webhook', whatsappController.handleMetaWebhook);
router.post('/webhook', whatsappController.handleTwilioWebhook);

router.use(verifyToken);

router.post('/send-receipt', whatsappLimiter, auditLog('send', 'whatsapp'), whatsappController.sendReceipt);
router.post('/send-test', whatsappLimiter, auditLog('send_test', 'whatsapp'), whatsappController.sendTestMessage);
router.post('/twilio/send-test', whatsappLimiter, auditLog('send_test', 'whatsapp'), whatsappController.sendTwilioTestMessage);

module.exports = router;
