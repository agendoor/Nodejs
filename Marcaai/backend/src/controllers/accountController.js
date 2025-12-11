const accountService = require('../services/accountService');

const getAccounts = async (req, res) => {
  try {
    const accounts = await accountService.getUserAccounts(req.uid);
    res.json({ success: true, data: accounts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createAccount = async (req, res) => {
  try {
    const account = await accountService.createAccount(req.uid, req.body);
    res.status(201).json({ success: true, data: account });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const transferFunds = async (req, res) => {
  try {
    const { fromAccountId, toAccountId, amount } = req.body;
    const result = await accountService.transferBetweenAccounts(
      req.uid,
      fromAccountId,
      toAccountId,
      amount
    );
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAccounts,
  createAccount,
  transferFunds
};
