const dataLayer = require('./dataLayer');

const getUserAccounts = async (uid) => {
  try {
    return await dataLayer.getUserAccounts(uid);
  } catch (error) {
    throw error;
  }
};

const createAccount = async (uid, accountData) => {
  try {
    const { name, type, initialBalance } = accountData;
    
    const account = {
      name,
      type: type || 'corrente',
      balance: initialBalance || 0,
      active: true,
      createdAt: new Date().toISOString()
    };

    const result = await dataLayer.createAccount(uid, account);
    return { id: result.id, ...account };
  } catch (error) {
    throw error;
  }
};

const updateAccountBalance = async (uid, accountId, amount) => {
  try {
    const account = await dataLayer.getAccount(uid, accountId);
    if (!account) {
      throw new Error('Conta não encontrada');
    }

    const newBalance = account.balance + amount;
    await dataLayer.updateAccount(uid, accountId, { balance: newBalance });

    return { id: accountId, balance: newBalance };
  } catch (error) {
    throw error;
  }
};

const transferBetweenAccounts = async (uid, fromAccountId, toAccountId, amount) => {
  try {
    await updateAccountBalance(uid, fromAccountId, -amount);
    await updateAccountBalance(uid, toAccountId, amount);

    await dataLayer.addAuditLog(uid, {
      type: 'transfer',
      from: fromAccountId,
      to: toAccountId,
      amount,
      date: new Date().toISOString()
    });

    return { success: true };
  } catch (error) {
    throw error;
  }
};

module.exports = {
  getUserAccounts,
  createAccount,
  updateAccountBalance,
  transferBetweenAccounts
};
