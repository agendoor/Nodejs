const express = require('express');
const router = express.Router();
const multer = require('multer');
const receiptController = require('../controllers/receiptController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { uploadLimiter } = require('../middlewares/rateLimiter');
const { auditLog } = require('../middlewares/auditMiddleware');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de arquivo não permitido. Use JPEG, PNG ou PDF.'));
    }
  }
});

router.use(verifyToken);

router.post('/upload', uploadLimiter, upload.single('file'), auditLog('upload', 'receipt'), receiptController.uploadReceipt);

router.get('/:receiptId', receiptController.getReceipt);

router.get('/', receiptController.getUserReceipts);

module.exports = router;
