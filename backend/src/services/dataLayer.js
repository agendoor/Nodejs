const { isInitialized, db, auth, storage } = require('../config/firebase');
const mockDataService = require('./mockDataService');

const crypto = require('crypto');

const useMock = () => !isInitialized();

const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

const mockAuthUsers = new Map();

const dataLayer = {
  async createAuthUser(email, password, displayName, phoneNumber) {
    if (useMock()) {
      const uid = `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const hashedPassword = hashPassword(password);
      
      mockAuthUsers.set(email, {
        uid,
        email,
        password: hashedPassword,
        displayName,
        phoneNumber
      });
      
      return { uid, email };
    }
    
    return await auth().createUser({
      email,
      password,
      displayName,
      phoneNumber
    });
  },

  async verifyPassword(email, password) {
    if (useMock()) {
      const user = mockAuthUsers.get(email);
      if (!user) return null;
      
      const hashedPassword = hashPassword(password);
      if (user.password === hashedPassword) {
        return user.uid;
      }
      return null;
    }
    
    return null;
  },

  async getUserByEmail(email) {
    if (useMock()) {
      const user = mockAuthUsers.get(email);
      return user || null;
    }
    
    try {
      return await auth().getUserByEmail(email);
    } catch (error) {
      if (error.code === 'auth/user-not-found') {
        return null;
      }
      throw error;
    }
  },

  async createUser(uid, userData) {
    if (useMock()) {
      return await mockDataService.createUser(uid, userData);
    }
    
    await db().collection('users').doc(uid).set(userData);
    return userData;
  },

  async getUser(uid) {
    if (useMock()) {
      return await mockDataService.getUser(uid);
    }
    
    const doc = await db().collection('users').doc(uid).get();
    return doc.exists ? doc.data() : null;
  },

  async updateUser(uid, updates) {
    if (useMock()) {
      return await mockDataService.updateUser(uid, updates);
    }
    
    await db().collection('users').doc(uid).update(updates);
    const doc = await db().collection('users').doc(uid).get();
    return doc.data();
  },

  async createFinancialSettings(uid, settings) {
    if (useMock()) {
      return await mockDataService.createFinancialSettings(uid, settings);
    }
    
    await db().collection('financial_settings').doc(uid).set(settings);
    return settings;
  },

  async getFinancialSettings(uid) {
    if (useMock()) {
      return await mockDataService.getFinancialSettings(uid);
    }
    
    const doc = await db().collection('financial_settings').doc(uid).get();
    return doc.exists ? doc.data() : null;
  },

  async createTransaction(uid, transactionData) {
    if (useMock()) {
      return await mockDataService.createTransaction(uid, transactionData);
    }
    
    const docRef = await db().collection('transactions').doc(uid).collection('items').add(transactionData);
    return { id: docRef.id, ...transactionData };
  },

  async getTransaction(uid, transactionId) {
    if (useMock()) {
      return await mockDataService.getTransaction(uid, transactionId);
    }
    
    const doc = await db().collection('transactions').doc(uid).collection('items').doc(transactionId).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  },

  async updateTransaction(uid, transactionId, updates) {
    if (useMock()) {
      return await mockDataService.updateTransaction(uid, transactionId, updates);
    }
    
    await db().collection('transactions').doc(uid).collection('items').doc(transactionId).update(updates);
    const doc = await db().collection('transactions').doc(uid).collection('items').doc(transactionId).get();
    return { id: doc.id, ...doc.data() };
  },

  async deleteTransaction(uid, transactionId) {
    if (useMock()) {
      return await mockDataService.deleteTransaction(uid, transactionId);
    }
    
    await db().collection('transactions').doc(uid).collection('items').doc(transactionId).delete();
    return true;
  },

  async getTransactions(uid, filters = {}) {
    if (useMock()) {
      return await mockDataService.getTransactions(uid, filters);
    }
    
    let query = db().collection('transactions').doc(uid).collection('items');
    
    if (filters.tipo) {
      query = query.where('tipo', '==', filters.tipo);
    }
    if (filters.categoria) {
      query = query.where('categoria', '==', filters.categoria);
    }
    if (filters.status) {
      query = query.where('status', '==', filters.status);
    }
    
    query = query.orderBy('data', 'desc').limit(100);
    
    const snapshot = await query.get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async createReceipt(uid, receiptData) {
    if (useMock()) {
      return await mockDataService.createReceipt(uid, receiptData);
    }
    
    const docRef = await db().collection('receipts').doc(uid).collection('items').add(receiptData);
    return { id: docRef.id, ...receiptData };
  },

  async getReceipt(uid, receiptId) {
    if (useMock()) {
      return await mockDataService.getReceipt(uid, receiptId);
    }
    
    const doc = await db().collection('receipts').doc(uid).collection('items').doc(receiptId).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  },

  async getReceipts(uid) {
    if (useMock()) {
      return await mockDataService.getReceipts(uid);
    }
    
    const snapshot = await db()
      .collection('receipts')
      .doc(uid)
      .collection('items')
      .orderBy('criadoEm', 'desc')
      .limit(50)
      .get();
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async addAuditLog(uid, logData) {
    if (useMock()) {
      return await mockDataService.addAuditLog(uid, logData);
    }
    
    const docRef = await db().collection('audit_logs').doc(uid).collection('items').add(logData);
    return { id: docRef.id, ...logData };
  },

  async getCustomCategories(uid) {
    if (useMock()) {
      return [];
    }
    
    const snapshot = await db()
      .collection('categories')
      .doc(uid)
      .collection('items')
      .get();
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async createCategory(uid, categoryData) {
    if (useMock()) {
      return { id: `cat_${Date.now()}`, ...categoryData };
    }
    
    const docRef = await db().collection('categories').doc(uid).collection('items').add(categoryData);
    return { id: docRef.id, ...categoryData };
  },

  async deleteCategory(uid, categoryId) {
    if (useMock()) {
      return true;
    }
    
    await db().collection('categories').doc(uid).collection('items').doc(categoryId).delete();
    return true;
  },

  async updateCategory(uid, categoryId, updates) {
    if (useMock()) {
      return { id: categoryId, ...updates };
    }
    
    await db().collection('categories').doc(uid).collection('items').doc(categoryId).update({
      ...updates,
      updatedAt: new Date().toISOString()
    });
    const doc = await db().collection('categories').doc(uid).collection('items').doc(categoryId).get();
    return { id: doc.id, ...doc.data() };
  },

  async getCategory(uid, categoryId) {
    if (useMock()) {
      return { id: categoryId };
    }
    
    const doc = await db().collection('categories').doc(uid).collection('items').doc(categoryId).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  },

  async getUserAccounts(uid) {
    if (useMock()) {
      return [];
    }
    
    const snapshot = await db()
      .collection('accounts')
      .doc(uid)
      .collection('items')
      .where('active', '==', true)
      .get();
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async createAccount(uid, accountData) {
    if (useMock()) {
      return { id: `acc_${Date.now()}`, ...accountData };
    }
    
    const docRef = await db().collection('accounts').doc(uid).collection('items').add(accountData);
    return { id: docRef.id, ...accountData };
  },

  async getAccount(uid, accountId) {
    if (useMock()) {
      return { id: accountId, balance: 0 };
    }
    
    const doc = await db().collection('accounts').doc(uid).collection('items').doc(accountId).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  },

  async updateAccount(uid, accountId, updates) {
    if (useMock()) {
      return { id: accountId, ...updates };
    }
    
    await db().collection('accounts').doc(uid).collection('items').doc(accountId).update(updates);
    const doc = await db().collection('accounts').doc(uid).collection('items').doc(accountId).get();
    return { id: doc.id, ...doc.data() };
  },

  async createRecurringTransaction(uid, recurringData) {
    if (useMock()) {
      return { id: `rec_${Date.now()}`, ...recurringData };
    }
    
    const docRef = await db().collection('recurring_transactions').doc(uid).collection('items').add(recurringData);
    return { id: docRef.id, ...recurringData };
  },

  async getRecurringTransactions(uid) {
    if (useMock()) {
      return [];
    }
    
    const snapshot = await db()
      .collection('recurring_transactions')
      .doc(uid)
      .collection('items')
      .get();
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async getRecurringTransactionById(uid, recurringId) {
    if (useMock()) {
      return { id: recurringId };
    }
    
    const doc = await db().collection('recurring_transactions').doc(uid).collection('items').doc(recurringId).get();
    return doc.exists ? { id: doc.id, ...doc.data() } : null;
  },

  async updateRecurringTransaction(uid, recurringId, updates) {
    if (useMock()) {
      return { id: recurringId, ...updates };
    }
    
    await db().collection('recurring_transactions').doc(uid).collection('items').doc(recurringId).update(updates);
    const doc = await db().collection('recurring_transactions').doc(uid).collection('items').doc(recurringId).get();
    return { id: doc.id, ...doc.data() };
  },

  async deleteRecurringTransaction(uid, recurringId) {
    if (useMock()) {
      return true;
    }
    
    await db().collection('recurring_transactions').doc(uid).collection('items').doc(recurringId).delete();
    return true;
  },

  async getAllUsersWithRecurring() {
    if (useMock()) {
      return [];
    }
    
    const snapshot = await db().collection('recurring_transactions').get();
    return snapshot.docs.map(doc => doc.id);
  },

  async createAuditLog(logData) {
    if (useMock()) {
      console.log('📝 [MOCK] Audit log:', logData);
      return { id: `mock_log_${Date.now()}`, ...logData };
    }
    
    const docRef = await db().collection('audit_logs').add(logData);
    return { id: docRef.id, ...logData };
  },

  async getAuditLogs(userId, tenantId, filters = {}) {
    if (useMock()) {
      return [];
    }
    
    let query = db().collection('audit_logs')
      .where('userId', '==', userId)
      .where('tenantId', '==', tenantId)
      .orderBy('timestamp', 'desc');
    
    if (filters.limit) {
      query = query.limit(filters.limit);
    }
    
    const snapshot = await query.get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async getUserAuditLogs(userId, tenantId, limit = 50) {
    if (useMock()) {
      return [];
    }
    
    const snapshot = await db().collection('audit_logs')
      .where('userId', '==', userId)
      .where('tenantId', '==', tenantId)
      .orderBy('timestamp', 'desc')
      .limit(limit)
      .get();
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async addPushSubscription(uid, subscription) {
    if (useMock()) {
      console.log('📱 [MOCK] Push subscription added:', uid);
      return subscription;
    }
    
    const docRef = await db().collection('push_subscriptions').doc(uid).collection('items').add(subscription);
    return { id: docRef.id, ...subscription };
  },

  async removePushSubscription(uid, endpoint) {
    if (useMock()) {
      console.log('📱 [MOCK] Push subscription removed:', uid);
      return true;
    }
    
    const snapshot = await db().collection('push_subscriptions')
      .doc(uid)
      .collection('items')
      .where('endpoint', '==', endpoint)
      .get();
    
    const batch = db().batch();
    snapshot.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
    
    return true;
  },

  async getPushSubscriptions(uid) {
    if (useMock()) {
      return [];
    }
    
    const snapshot = await db().collection('push_subscriptions')
      .doc(uid)
      .collection('items')
      .get();
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async getAllRecurringTransactions() {
    if (useMock()) {
      return [];
    }
    
    const usersSnapshot = await db().collection('recurring_transactions').get();
    const allRecurring = [];
    
    for (const userDoc of usersSnapshot.docs) {
      const itemsSnapshot = await db().collection('recurring_transactions')
        .doc(userDoc.id)
        .collection('items')
        .where('ativo', '==', true)
        .get();
      
      itemsSnapshot.docs.forEach(doc => {
        allRecurring.push({
          id: doc.id,
          userId: userDoc.id,
          ...doc.data()
        });
      });
    }
    
    return allRecurring;
  },

  async getUserRecurringTransactions(uid) {
    if (useMock()) {
      return [];
    }
    
    const snapshot = await db().collection('recurring_transactions')
      .doc(uid)
      .collection('items')
      .where('ativo', '==', true)
      .get();
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async deleteCollectionInBatches(collectionRef, batchSize = 400) {
    const snapshot = await collectionRef.limit(batchSize).get();
    
    if (snapshot.empty) {
      return;
    }
    
    const batch = db().batch();
    snapshot.docs.forEach(doc => batch.delete(doc.ref));
    await batch.commit();
    
    if (snapshot.size === batchSize) {
      await this.deleteCollectionInBatches(collectionRef, batchSize);
    }
  },

  async deleteUserTransactions(uid) {
    if (useMock()) {
      console.log('🗑️ [MOCK] Transações do usuário excluídas:', uid);
      return true;
    }
    
    const collectionRef = db().collection('transactions').doc(uid).collection('items');
    await this.deleteCollectionInBatches(collectionRef);
    
    await db().collection('transactions').doc(uid).delete().catch(() => {});
    return true;
  },

  async deleteUserRecurringTransactions(uid) {
    if (useMock()) {
      console.log('🗑️ [MOCK] Transações recorrentes excluídas:', uid);
      return true;
    }
    
    const collectionRef = db().collection('recurring_transactions').doc(uid).collection('items');
    await this.deleteCollectionInBatches(collectionRef);
    
    await db().collection('recurring_transactions').doc(uid).delete().catch(() => {});
    return true;
  },

  async deleteUserCategories(uid) {
    if (useMock()) {
      console.log('🗑️ [MOCK] Categorias excluídas:', uid);
      return true;
    }
    
    const collectionRef = db().collection('categories').doc(uid).collection('items');
    await this.deleteCollectionInBatches(collectionRef);
    
    await db().collection('categories').doc(uid).delete().catch(() => {});
    return true;
  },

  async deleteUserAccounts(uid) {
    if (useMock()) {
      console.log('🗑️ [MOCK] Contas excluídas:', uid);
      return true;
    }
    
    const collectionRef = db().collection('accounts').doc(uid).collection('items');
    await this.deleteCollectionInBatches(collectionRef);
    
    await db().collection('accounts').doc(uid).delete().catch(() => {});
    return true;
  },

  async deleteUserReceipts(uid) {
    if (useMock()) {
      console.log('🗑️ [MOCK] Comprovantes excluídos:', uid);
      return true;
    }
    
    const collectionRef = db().collection('receipts').doc(uid).collection('items');
    await this.deleteCollectionInBatches(collectionRef);
    
    await db().collection('receipts').doc(uid).delete().catch(() => {});
    return true;
  },

  async deleteUserPushSubscriptions(uid) {
    if (useMock()) {
      console.log('🗑️ [MOCK] Inscrições push excluídas:', uid);
      return true;
    }
    
    const collectionRef = db().collection('push_subscriptions').doc(uid).collection('items');
    await this.deleteCollectionInBatches(collectionRef);
    
    await db().collection('push_subscriptions').doc(uid).delete().catch(() => {});
    return true;
  },

  async deleteFinancialSettings(uid) {
    if (useMock()) {
      console.log('🗑️ [MOCK] Configurações financeiras excluídas:', uid);
      return true;
    }
    
    await db().collection('financial_settings').doc(uid).delete().catch(() => {});
    return true;
  },

  async deleteUser(uid) {
    if (useMock()) {
      console.log('🗑️ [MOCK] Usuário excluído:', uid);
      return true;
    }
    
    await db().collection('users').doc(uid).delete();
    return true;
  },

  async deleteAuthUser(uid) {
    if (useMock()) {
      console.log('🗑️ [MOCK] Usuário auth excluído:', uid);
      return true;
    }
    
    await auth().deleteUser(uid);
    return true;
  },

  async addDependentPhone(uid, dependentData) {
    if (useMock()) {
      console.log('📱 [MOCK] Adicionando dependente:', dependentData);
      return { id: `dep_${Date.now()}`, ...dependentData };
    }
    
    const docRef = await db().collection('users').doc(uid).collection('dependentes').add({
      ...dependentData,
      criadoEm: new Date().toISOString(),
      status: 'ativo'
    });
    return { id: docRef.id, ...dependentData };
  },

  async getDependentPhones(uid) {
    if (useMock()) {
      console.log('📱 [MOCK] Obtendo dependentes para:', uid);
      return [];
    }
    
    const snapshot = await db().collection('users').doc(uid).collection('dependentes').get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async removeDependentPhone(uid, dependentId) {
    if (useMock()) {
      console.log('📱 [MOCK] Removendo dependente:', dependentId);
      return true;
    }
    
    await db().collection('users').doc(uid).collection('dependentes').doc(dependentId).delete();
    return true;
  },

  async updateDependentPhone(uid, dependentId, updates) {
    if (useMock()) {
      console.log('📱 [MOCK] Atualizando dependente:', dependentId);
      return true;
    }
    
    await db().collection('users').doc(uid).collection('dependentes').doc(dependentId).update({
      ...updates,
      atualizadoEm: new Date().toISOString()
    });
    return true;
  },

  async getUserByDependentPhone(phoneNumber) {
    if (useMock()) {
      console.log('📱 [MOCK] Buscando usuário por telefone de dependente:', phoneNumber);
      return null;
    }
    
    const usersSnapshot = await db().collection('users').get();
    
    for (const userDoc of usersSnapshot.docs) {
      const dependentesSnapshot = await db()
        .collection('users')
        .doc(userDoc.id)
        .collection('dependentes')
        .where('telefone', '==', phoneNumber)
        .where('status', '==', 'ativo')
        .limit(1)
        .get();
      
      if (!dependentesSnapshot.empty) {
        const dependente = dependentesSnapshot.docs[0];
        return {
          uid: userDoc.id,
          userData: userDoc.data(),
          dependente: { id: dependente.id, ...dependente.data() }
        };
      }
    }
    
    return null;
  },

  async checkDependentPhoneExists(phoneNumber) {
    if (useMock()) {
      return false;
    }
    
    const usersSnapshot = await db().collection('users').get();
    
    for (const userDoc of usersSnapshot.docs) {
      const dependentesSnapshot = await db()
        .collection('users')
        .doc(userDoc.id)
        .collection('dependentes')
        .where('telefone', '==', phoneNumber)
        .limit(1)
        .get();
      
      if (!dependentesSnapshot.empty) {
        return true;
      }
    }
    
    return false;
  },

  async createUserSynonym(uid, synonymData) {
    if (useMock()) {
      console.log('📝 [MOCK] Salvando sinônimo para usuário:', uid, synonymData);
      return { id: `mock_syn_${Date.now()}`, ...synonymData };
    }
    
    const docRef = await db()
      .collection('users')
      .doc(uid)
      .collection('synonyms')
      .add({
        ...synonymData,
        criadoEm: new Date().toISOString(),
        usos: 1
      });
    
    return { id: docRef.id, ...synonymData };
  },

  async getUserSynonyms(uid) {
    if (useMock()) {
      return [];
    }
    
    const snapshot = await db()
      .collection('users')
      .doc(uid)
      .collection('synonyms')
      .orderBy('usos', 'desc')
      .get();
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  async incrementSynonymUsage(uid, synonymId) {
    if (useMock()) {
      return;
    }
    
    const docRef = db()
      .collection('users')
      .doc(uid)
      .collection('synonyms')
      .doc(synonymId);
    
    const doc = await docRef.get();
    if (doc.exists) {
      await docRef.update({
        usos: (doc.data().usos || 0) + 1,
        ultimoUso: new Date().toISOString()
      });
    }
  },

  async findSynonymByTerm(uid, termo) {
    if (useMock()) {
      return null;
    }
    
    const termoNorm = termo.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    
    const snapshot = await db()
      .collection('users')
      .doc(uid)
      .collection('synonyms')
      .get();
    
    for (const doc of snapshot.docs) {
      const data = doc.data();
      const termoSalvoNorm = (data.termo || '').toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      
      if (termoNorm.includes(termoSalvoNorm) || termoSalvoNorm.includes(termoNorm)) {
        return { id: doc.id, ...data };
      }
    }
    
    return null;
  },

  async getGlobalSynonyms() {
    if (useMock()) {
      return [];
    }
    
    try {
      const snapshot = await db()
        .collection('global_synonyms')
        .orderBy('usos', 'desc')
        .limit(500)
        .get();
      
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error('Erro ao buscar sinônimos globais:', error);
      return [];
    }
  },

  async createOrUpdateGlobalSynonym(termo, categoriaId, subcategoriaId) {
    if (useMock()) {
      return;
    }
    
    try {
      const termoNorm = termo.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      
      const existing = await db()
        .collection('global_synonyms')
        .where('termoNormalizado', '==', termoNorm)
        .limit(1)
        .get();
      
      if (!existing.empty) {
        const doc = existing.docs[0];
        await doc.ref.update({
          usos: (doc.data().usos || 0) + 1,
          ultimoUso: new Date().toISOString()
        });
      } else {
        await db().collection('global_synonyms').add({
          termo,
          termoNormalizado: termoNorm,
          categoriaId,
          subcategoriaId,
          usos: 1,
          criadoEm: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Erro ao salvar sinônimo global:', error);
    }
  },

  isUsingMock: useMock
};

module.exports = dataLayer;
