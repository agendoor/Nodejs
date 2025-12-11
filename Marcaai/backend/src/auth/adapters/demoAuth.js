const crypto = require('crypto');

class DemoAuthAdapter {
  constructor() {
    this.demoUsers = new Map();
    this.demoTokens = new Map();
    this.validDemoPrefix = 'DEMO_';
    console.log('⚠️  DemoAuth ativado - NÃO USE EM PRODUÇÃO');
    console.log('⚠️  Apenas tokens com prefixo DEMO_ são aceitos');
  }

  async verifyToken(token) {
    try {
      if (process.env.NODE_ENV === 'production') {
        return {
          success: false,
          error: 'DemoAuth não disponível em produção'
        };
      }

      if (!token.startsWith(this.validDemoPrefix)) {
        return {
          success: false,
          error: 'Token inválido. Use tokens com prefixo DEMO_ em modo desenvolvimento'
        };
      }

      const userData = this.demoTokens.get(token);
      
      if (!userData) {
        const tokenWithoutPrefix = token.substring(this.validDemoPrefix.length);
        const hash = crypto.createHash('sha256').update(tokenWithoutPrefix).digest('hex');
        const uid = `demo_${hash.substring(0, 28)}`;
        
        const demoUser = {
          uid,
          email: `demo-${hash.substring(0, 8)}@demo.local`,
          roles: ['user'],
          tenantId: 'default',
          isDemoMode: true
        };
        
        this.demoTokens.set(token, demoUser);
        
        return {
          success: true,
          user: demoUser
        };
      }
      
      return {
        success: true,
        user: userData
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  async createCustomToken(uid, additionalClaims = {}) {
    try {
      const token = crypto.randomBytes(32).toString('hex');
      const userData = {
        uid,
        roles: additionalClaims.roles || ['user'],
        tenantId: additionalClaims.tenantId || 'default',
        isDemoMode: true,
        ...additionalClaims
      };
      
      this.demoTokens.set(token, userData);
      this.demoUsers.set(uid, userData);
      
      return { success: true, token };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async setCustomClaims(uid, claims) {
    try {
      const userData = this.demoUsers.get(uid);
      if (userData) {
        Object.assign(userData, claims);
        this.demoUsers.set(uid, userData);
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  getName() {
    return 'DemoAuth';
  }
}

module.exports = DemoAuthAdapter;
