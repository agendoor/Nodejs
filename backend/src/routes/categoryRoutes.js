const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { apiLimiter } = require('../middlewares/rateLimiter');
const { auditLog } = require('../middlewares/auditMiddleware');

router.use(verifyToken);
router.use(apiLimiter);

router.get('/', categoryController.getCategories);
router.post('/', auditLog('create', 'category'), categoryController.createCategory);
router.delete('/:id', auditLog('delete', 'category'), categoryController.deleteCategory);

module.exports = router;
