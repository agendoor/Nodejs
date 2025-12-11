const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middlewares/authMiddleware');
const { apiLimiter } = require('../middlewares/rateLimiter');
const insightsController = require('../controllers/insightsController');

router.use(verifyToken);
router.use(apiLimiter);

router.get('/', insightsController.getInsights);
router.get('/metas-progress', insightsController.getMetasProgress);
router.get('/projecao-mensal', insightsController.getProjecaoMensal);

module.exports = router;
