const rateLimit = require('express-rate-limit');

const createRateLimiter = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    message: {
      success: false,
      message: message || 'Muitas requisições. Tente novamente mais tarde.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      console.warn(`⚠️  Rate limit excedido: ${req.ip} - ${req.path}`);
      res.status(429).json({
        success: false,
        message: message || 'Muitas requisições. Tente novamente mais tarde.',
      });
    }
  });
};

const authLimiter = createRateLimiter(
  60 * 1000,
  5,
  'Muitas tentativas de autenticação. Tente novamente em 1 minuto.'
);

const apiLimiter = createRateLimiter(
  60 * 1000,
  100,
  'Limite de requisições excedido. Tente novamente em 1 minuto.'
);

const uploadLimiter = createRateLimiter(
  60 * 1000,
  10,
  'Muitos uploads. Tente novamente em 1 minuto.'
);

const whatsappLimiter = createRateLimiter(
  1000,
  1,
  'Aguarde 1 segundo entre requisições WhatsApp.'
);

module.exports = {
  authLimiter,
  apiLimiter,
  uploadLimiter,
  whatsappLimiter
};
