const auditService = require('../services/auditService');

const captureRequestData = (req, res, next) => {
  req.requestMetadata = {
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get('user-agent'),
    origin: req.get('origin') || 'unknown',
    timestamp: new Date().toISOString()
  };
  
  next();
};

const auditLog = (action, resource) => {
  return async (req, res, next) => {
    const originalJson = res.json.bind(res);
    const originalSend = res.send.bind(res);
    const originalStatus = res.status.bind(res);
    
    let isLogged = false;
    
    const logAudit = (data, statusCode) => {
      if (isLogged || !req.user || !req.user.uid) return;
      isLogged = true;
      
      const status = statusCode >= 200 && statusCode < 300 ? 'success' : 'error';
      
      auditService.logAction({
        userId: req.user.uid,
        tenantId: req.tenantId || 'default',
        action,
        resource,
        resourceId: req.params.id || req.params.transactionId || req.params.recurringId || null,
        oldData: req.oldData || null,
        newData: req.body || null,
        ip: req.requestMetadata?.ip,
        userAgent: req.requestMetadata?.userAgent,
        origin: req.requestMetadata?.origin,
        status,
        errorMessage: status === 'error' ? (data?.message || data?.error || 'Erro desconhecido') : null
      }).catch(err => console.error('Erro ao registrar auditoria:', err));
    };
    
    res.json = function (data) {
      logAudit(data, res.statusCode);
      return originalJson(data);
    };
    
    res.send = function (data) {
      logAudit(data, res.statusCode);
      return originalSend(data);
    };
    
    res.status = function (code) {
      res.statusCode = code;
      return originalStatus(code);
    };
    
    res.on('finish', () => {
      if (!isLogged && req.user && req.user.uid) {
        logAudit(null, res.statusCode);
      }
    });
    
    next();
  };
};

module.exports = {
  captureRequestData,
  auditLog
};
