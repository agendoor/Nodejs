const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { authLimiter } = require('../middlewares/rateLimiter');
const { auditLog } = require('../middlewares/auditMiddleware');

router.post('/register',
  authLimiter,
  [
    body('email').isEmail().withMessage('Email inválido'),
    body('password').isLength({ min: 6 }).withMessage('Senha deve ter no mínimo 6 caracteres'),
    body('nome').notEmpty().withMessage('Nome é obrigatório'),
    body('telefone').notEmpty().withMessage('Telefone é obrigatório'),
    body('cpf').notEmpty().withMessage('CPF é obrigatório')
  ],
  authController.register
);

router.put('/profile', verifyToken, auditLog('update', 'profile'), authController.updateProfile);

router.get('/profile', verifyToken, authController.getUserProfile);

router.delete('/account', verifyToken, auditLog('delete', 'account'), authController.deleteAccount);

router.get('/dependentes', verifyToken, authController.getDependents);

router.post('/dependentes', 
  verifyToken, 
  auditLog('create', 'dependent'),
  authController.addDependent
);

router.delete('/dependentes/:id', 
  verifyToken, 
  auditLog('delete', 'dependent'),
  authController.removeDependent
);

module.exports = router;
