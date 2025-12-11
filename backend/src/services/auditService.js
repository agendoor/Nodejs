const dataLayer = require('./dataLayer');

const logAction = async ({
  userId,
  tenantId = 'default',
  action,
  resource,
  resourceId = null,
  oldData = null,
  newData = null,
  ip = null,
  userAgent = null,
  origin = 'api',
  status = 'success',
  errorMessage = null
}) => {
  try {
    const logData = {
      userId,
      tenantId,
      action,
      resource,
      resourceId,
      oldData: oldData ? JSON.stringify(oldData) : null,
      newData: newData ? JSON.stringify(newData) : null,
      ip,
      userAgent,
      origin,
      status,
      errorMessage,
      timestamp: new Date().toISOString()
    };

    await dataLayer.createAuditLog(logData);
    
    console.log(`📝 Audit Log: [${status.toUpperCase()}] ${action} on ${resource} by ${userId} from ${origin}`);
  } catch (error) {
    console.error('❌ Erro ao criar audit log:', error);
  }
};

const getAuditLogs = async (userId, tenantId, filters = {}) => {
  try {
    return await dataLayer.getAuditLogs(userId, tenantId, filters);
  } catch (error) {
    console.error('❌ Erro ao obter audit logs:', error);
    throw error;
  }
};

const getUserAuditLogs = async (userId, tenantId, limit = 50) => {
  try {
    return await dataLayer.getUserAuditLogs(userId, tenantId, limit);
  } catch (error) {
    console.error('❌ Erro ao obter logs do usuário:', error);
    throw error;
  }
};

module.exports = {
  logAction,
  getAuditLogs,
  getUserAuditLogs
};
