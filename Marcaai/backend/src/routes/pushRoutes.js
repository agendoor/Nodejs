const express = require('express');
const router = express.Router();
const pushController = require('../controllers/pushController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/subscribe', pushController.subscribe);

router.post('/unsubscribe', authMiddleware.verifyToken, pushController.unsubscribe);

router.get('/reminders', authMiddleware.verifyToken, pushController.getReminders);

router.post('/test', authMiddleware.verifyToken, pushController.sendTestNotification);

module.exports = router;
