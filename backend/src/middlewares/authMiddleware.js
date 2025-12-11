const { getAuthAdapter } = require('../auth/authFactory');

const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.split('Bearer ')[1];
    
    console.log(`🔐 [${req.method} ${req.path}] Verificando token:`, { 
      hasAuth: !!authHeader, 
      tokenLength: token?.length,
      method: req.method,
      path: req.path 
    });
    
    if (!token) {
      console.warn(`⚠️  [${req.method} ${req.path}] Token não fornecido`);
      return res.status(401).json({
        success: false,
        message: 'Token não fornecido'
      });
    }

    const authAdapter = getAuthAdapter();
    console.log(`🔐 [${req.method} ${req.path}] Usando adapter:`, authAdapter.getName());
    
    const result = await authAdapter.verifyToken(token);
    
    if (!result.success) {
      console.warn(`⚠️  [${req.method} ${req.path}] Token inválido:`, result.error);
      return res.status(403).json({
        success: false,
        message: 'Token inválido ou expirado',
        error: result.error
      });
    }

    console.log(`✅ [${req.method} ${req.path}] Token verificado para:`, result.user.email);
    req.user = result.user;
    req.uid = result.user.uid;
    req.roles = result.user.roles || ['user'];
    req.tenantId = result.user.tenantId || 'default';
    
    next();
  } catch (error) {
    console.error(`❌ [${req.method} ${req.path}] ERRO na verificação do token:`, error.message);
    return res.status(500).json({
      success: false,
      message: 'Erro ao verificar token',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    const userRoles = req.roles || [];
    
    const hasPermission = allowedRoles.some(role => userRoles.includes(role));
    
    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message: 'Você não tem permissão para acessar este recurso',
        requiredRoles: allowedRoles,
        userRoles
      });
    }
    
    next();
  };
};

module.exports = { verifyToken, requireRole };
