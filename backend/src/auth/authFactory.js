const FirebaseAuthAdapter = require('./adapters/firebaseAuth');
const DemoAuthAdapter = require('./adapters/demoAuth');
const { isInitialized } = require('../config/firebase');

let authInstance = null;

const createAuthAdapter = () => {
  if (authInstance) {
    return authInstance;
  }

  if (isInitialized()) {
    console.log('✅ Usando FirebaseAuth (produção)');
    authInstance = new FirebaseAuthAdapter();
  } else {
    console.log('⚠️  Usando DemoAuth (desenvolvimento) - NÃO USE EM PRODUÇÃO');
    authInstance = new DemoAuthAdapter();
  }

  return authInstance;
};

const getAuthAdapter = () => {
  if (!authInstance) {
    return createAuthAdapter();
  }
  return authInstance;
};

module.exports = {
  createAuthAdapter,
  getAuthAdapter
};
