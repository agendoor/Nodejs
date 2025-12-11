const { LRUCache } = require('lru-cache');

const conversationCache = new LRUCache({
  max: 1000,
  ttl: 1000 * 60 * 30
});

const conversationStateService = {
  getState(phoneNumber) {
    return conversationCache.get(phoneNumber) || null;
  },

  setState(phoneNumber, newState) {
    const existingState = conversationCache.get(phoneNumber) || {};
    conversationCache.set(phoneNumber, {
      ...existingState,
      ...newState,
      updatedAt: new Date().toISOString()
    });
  },

  clearState(phoneNumber) {
    conversationCache.delete(phoneNumber);
  },

  setPendingTransaction(phoneNumber, uid, transactionData) {
    this.clearState(phoneNumber);
    conversationCache.set(phoneNumber, {
      type: 'pending_category',
      uid,
      transaction: transactionData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  },

  getPendingTransaction(phoneNumber) {
    const state = this.getState(phoneNumber);
    if (state?.type === 'pending_category') {
      return state;
    }
    return null;
  },

  setPendingConfirmation(phoneNumber, uid, transactionData, detectedCategory, originalText = null) {
    this.clearState(phoneNumber);
    conversationCache.set(phoneNumber, {
      type: 'pending_confirmation',
      uid,
      transaction: transactionData,
      detectedCategory,
      originalText: originalText || transactionData.descricao,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  },

  getPendingConfirmation(phoneNumber) {
    const state = this.getState(phoneNumber);
    if (state?.type === 'pending_confirmation') {
      return state;
    }
    return null;
  },

  setEditingTransaction(phoneNumber, uid, transactionData, detectedCategory, editField) {
    this.clearState(phoneNumber);
    conversationCache.set(phoneNumber, {
      type: 'editing_transaction',
      uid,
      transaction: transactionData,
      detectedCategory,
      editField,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  },

  getEditingTransaction(phoneNumber) {
    const state = this.getState(phoneNumber);
    if (state?.type === 'editing_transaction') {
      return state;
    }
    return null;
  },

  setWaitingEditChoice(phoneNumber, uid, transactionData, detectedCategory) {
    this.clearState(phoneNumber);
    conversationCache.set(phoneNumber, {
      type: 'waiting_edit_choice',
      uid,
      transaction: transactionData,
      detectedCategory,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  },

  getWaitingEditChoice(phoneNumber) {
    const state = this.getState(phoneNumber);
    if (state?.type === 'waiting_edit_choice') {
      return state;
    }
    return null;
  },

  setWaitingNewCategory(phoneNumber, uid, transactionData) {
    this.clearState(phoneNumber);
    conversationCache.set(phoneNumber, {
      type: 'waiting_new_category',
      uid,
      transaction: transactionData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  },

  isWaitingNewCategory(phoneNumber) {
    const state = this.getState(phoneNumber);
    return state?.type === 'waiting_new_category';
  },

  setWaitingSubcategorySelection(phoneNumber, uid, transactionData, category) {
    this.clearState(phoneNumber);
    conversationCache.set(phoneNumber, {
      type: 'waiting_subcategory',
      uid,
      transaction: transactionData,
      category,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  },

  getWaitingSubcategorySelection(phoneNumber) {
    const state = this.getState(phoneNumber);
    if (state?.type === 'waiting_subcategory') {
      return state;
    }
    return null;
  },

  setWaitingQueryCategory(phoneNumber, uid, queryData) {
    this.clearState(phoneNumber);
    conversationCache.set(phoneNumber, {
      type: 'waiting_query_category',
      uid,
      query: queryData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  },

  getWaitingQuery(phoneNumber) {
    const state = this.getState(phoneNumber);
    if (state?.type === 'waiting_query_category') {
      return state;
    }
    return null;
  },

  setPendingRecurring(phoneNumber, uid, recurringData, missingField) {
    this.clearState(phoneNumber);
    conversationCache.set(phoneNumber, {
      type: 'pending_recurring',
      uid,
      recurring: recurringData,
      missingField,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  },

  getPendingRecurring(phoneNumber) {
    const state = this.getState(phoneNumber);
    if (state?.type === 'pending_recurring') {
      return state;
    }
    return null;
  },

  updatePendingRecurring(phoneNumber, field, value) {
    const state = this.getState(phoneNumber);
    if (state?.type === 'pending_recurring') {
      state.recurring[field] = value;
      state.updatedAt = new Date().toISOString();
      conversationCache.set(phoneNumber, state);
      return state;
    }
    return null;
  },

  setWaitingNewValue(phoneNumber, uid, transactionData, detectedCategory) {
    this.clearState(phoneNumber);
    conversationCache.set(phoneNumber, {
      type: 'waiting_new_value',
      uid,
      transaction: transactionData,
      detectedCategory,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  },

  getWaitingNewValue(phoneNumber) {
    const state = this.getState(phoneNumber);
    if (state?.type === 'waiting_new_value') {
      return state;
    }
    return null;
  },

  setWaitingNewDate(phoneNumber, uid, transactionData, detectedCategory) {
    this.clearState(phoneNumber);
    conversationCache.set(phoneNumber, {
      type: 'waiting_new_date',
      uid,
      transaction: transactionData,
      detectedCategory,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  },

  getWaitingNewDate(phoneNumber) {
    const state = this.getState(phoneNumber);
    if (state?.type === 'waiting_new_date') {
      return state;
    }
    return null;
  },

  setPendingMultiConfirmation(phoneNumber, uid, transactions, detectedCategories) {
    this.clearState(phoneNumber);
    conversationCache.set(phoneNumber, {
      type: 'pending_multi_confirmation',
      uid,
      transactions,
      detectedCategories,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  },

  getPendingMultiConfirmation(phoneNumber) {
    const state = this.getState(phoneNumber);
    if (state?.type === 'pending_multi_confirmation') {
      return state;
    }
    return null;
  },

  setEditingMultiTransaction(phoneNumber, uid, transactions, detectedCategories, editIndex) {
    this.clearState(phoneNumber);
    conversationCache.set(phoneNumber, {
      type: 'editing_multi_transaction',
      uid,
      transactions,
      detectedCategories,
      editIndex,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  },

  getEditingMultiTransaction(phoneNumber) {
    const state = this.getState(phoneNumber);
    if (state?.type === 'editing_multi_transaction') {
      return state;
    }
    return null;
  }
};

module.exports = conversationStateService;
