const mockUsers = new Map();
const mockFinancialSettings = new Map();
const mockTransactions = new Map();
const mockReceipts = new Map();
const mockAuditLogs = new Map();

class MockDataService {
  async createUser(uid, userData) {
    mockUsers.set(uid, {
      ...userData,
      criadoEm: new Date().toISOString(),
      ativo: true
    });
    return mockUsers.get(uid);
  }

  async getUser(uid) {
    return mockUsers.get(uid) || null;
  }

  async updateUser(uid, data) {
    const user = mockUsers.get(uid);
    if (user) {
      mockUsers.set(uid, { ...user, ...data });
    }
    return mockUsers.get(uid);
  }

  async checkEmailExists(email) {
    for (const [uid, user] of mockUsers.entries()) {
      if (user.email === email) return true;
    }
    return false;
  }

  async createFinancialSettings(uid, settings) {
    mockFinancialSettings.set(uid, {
      ...settings,
      criadoEm: new Date().toISOString()
    });
    return mockFinancialSettings.get(uid);
  }

  async getFinancialSettings(uid) {
    return mockFinancialSettings.get(uid) || null;
  }

  async createTransaction(uid, transactionData) {
    const transactionId = `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    if (!mockTransactions.has(uid)) {
      mockTransactions.set(uid, new Map());
    }
    
    const userTransactions = mockTransactions.get(uid);
    userTransactions.set(transactionId, {
      ...transactionData,
      id: transactionId,
      criadoEm: new Date().toISOString()
    });
    
    return { id: transactionId, ...transactionData };
  }

  async getTransaction(uid, transactionId) {
    const userTransactions = mockTransactions.get(uid);
    return userTransactions ? userTransactions.get(transactionId) : null;
  }

  async updateTransaction(uid, transactionId, updates) {
    const userTransactions = mockTransactions.get(uid);
    if (userTransactions && userTransactions.has(transactionId)) {
      const transaction = userTransactions.get(transactionId);
      userTransactions.set(transactionId, { ...transaction, ...updates });
      return userTransactions.get(transactionId);
    }
    return null;
  }

  async deleteTransaction(uid, transactionId) {
    const userTransactions = mockTransactions.get(uid);
    if (userTransactions) {
      userTransactions.delete(transactionId);
      return true;
    }
    return false;
  }

  async getTransactions(uid, filters = {}) {
    const userTransactions = mockTransactions.get(uid);
    if (!userTransactions) return [];
    
    let transactions = Array.from(userTransactions.values());
    
    if (filters.tipo) {
      transactions = transactions.filter(t => t.tipo === filters.tipo);
    }
    if (filters.categoria) {
      transactions = transactions.filter(t => t.categoria === filters.categoria);
    }
    if (filters.status) {
      transactions = transactions.filter(t => t.status === filters.status);
    }
    
    return transactions.sort((a, b) => 
      new Date(b.data) - new Date(a.data)
    ).slice(0, 100);
  }

  async createReceipt(uid, receiptData) {
    const receiptId = `rec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    if (!mockReceipts.has(uid)) {
      mockReceipts.set(uid, new Map());
    }
    
    const userReceipts = mockReceipts.get(uid);
    userReceipts.set(receiptId, {
      ...receiptData,
      id: receiptId,
      criadoEm: new Date().toISOString()
    });
    
    return { id: receiptId, ...receiptData };
  }

  async getReceipt(uid, receiptId) {
    const userReceipts = mockReceipts.get(uid);
    return userReceipts ? userReceipts.get(receiptId) : null;
  }

  async getReceipts(uid) {
    const userReceipts = mockReceipts.get(uid);
    if (!userReceipts) return [];
    
    return Array.from(userReceipts.values())
      .sort((a, b) => new Date(b.criadoEm) - new Date(a.criadoEm))
      .slice(0, 50);
  }

  async addAuditLog(uid, logData) {
    const logId = `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    if (!mockAuditLogs.has(uid)) {
      mockAuditLogs.set(uid, new Map());
    }
    
    const userLogs = mockAuditLogs.get(uid);
    userLogs.set(logId, {
      ...logData,
      id: logId,
      data: new Date().toISOString()
    });
    
    return { id: logId, ...logData };
  }

  clearAll() {
    mockUsers.clear();
    mockFinancialSettings.clear();
    mockTransactions.clear();
    mockReceipts.clear();
    mockAuditLogs.clear();
  }
}

module.exports = new MockDataService();
