const admin = require('firebase-admin');
require('dotenv').config();

let firebaseInitialized = false;

const initializeFirebase = () => {
  try {
    if (!admin.apps.length) {
      const projectId = process.env.FIREBASE_PROJECT_ID;
      const privateKey = process.env.FIREBASE_PRIVATE_KEY;
      const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;

      console.log('🔍 Verificando credenciais Firebase:');
      console.log(`   - PROJECT_ID: ${projectId ? '✅ Presente' : '❌ Vazio'}`);
      console.log(`   - PRIVATE_KEY: ${privateKey ? `✅ Presente (${privateKey.length} chars)` : '❌ Vazio'}`);
      console.log(`   - CLIENT_EMAIL: ${clientEmail ? '✅ Presente' : '❌ Vazio'}`);

      if (projectId === 'demo-project' || !privateKey || privateKey === 'demo-key') {
        console.log('⚠️  Firebase em modo DEMO - Configure credenciais reais no .env para produção');
        console.log('📝 Veja .env.example para instruções de configuração');
        firebaseInitialized = false;
        return admin;
      }

      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          privateKey: privateKey.replace(/\\n/g, '\n'),
          clientEmail,
        }),
        storageBucket: `${projectId}.appspot.com`
      });
      console.log('✅ Firebase inicializado com sucesso');
      console.log(`🔐 Firestore está pronto para ${projectId}`);
      firebaseInitialized = true;
    }
    return admin;
  } catch (error) {
    console.error('❌ ERRO CRÍTICO ao inicializar Firebase:');
    console.error('   Message:', error.message);
    console.error('   Code:', error.code);
    console.log('⚠️  Servidor rodando em modo DEMO (sem Firebase)');
    console.log('📝 Configure as credenciais no arquivo .env para usar o Firebase');
    firebaseInitialized = false;
    return admin;
  }
};

const db = () => {
  if (!firebaseInitialized) {
    throw new Error('Firebase não inicializado. Configure as credenciais no .env');
  }
  return admin.firestore();
};

const auth = () => {
  if (!firebaseInitialized) {
    throw new Error('Firebase não inicializado. Configure as credenciais no .env');
  }
  return admin.auth();
};

const storage = () => {
  if (!firebaseInitialized) {
    throw new Error('Firebase não inicializado. Configure as credenciais no .env');
  }
  return admin.storage();
};

module.exports = {
  initializeFirebase,
  db,
  auth,
  storage,
  admin,
  isInitialized: () => firebaseInitialized
};
