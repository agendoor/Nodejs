const { auth: getFirebaseAuth } = require('../../config/firebase');

class FirebaseAuthAdapter {
  async verifyToken(token) {
    try {
      const decodedToken = await getFirebaseAuth().verifyIdToken(token);
      
      const roles = decodedToken.roles || decodedToken.customClaims?.roles || ['user'];
      const tenantId = decodedToken.tenantId || decodedToken.customClaims?.tenantId || 'default';
      
      return {
        success: true,
        user: {
          uid: decodedToken.uid,
          email: decodedToken.email,
          roles,
          tenantId,
          ...decodedToken
        }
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
      const token = await getFirebaseAuth().createCustomToken(uid, additionalClaims);
      return { success: true, token };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  async setCustomClaims(uid, claims) {
    try {
      await getFirebaseAuth().setCustomUserClaims(uid, claims);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  getName() {
    return 'FirebaseAuth';
  }
}

module.exports = FirebaseAuthAdapter;
