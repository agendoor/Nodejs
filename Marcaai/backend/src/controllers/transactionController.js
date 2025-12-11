const transactionService = require('../services/transactionService');

const createAutoTransaction = async (req, res) => {
  try {
    const { uid } = req.user;
    const transactionData = req.body;
    
    const result = await transactionService.createAutoTransaction(uid, transactionData);
    
    res.status(201).json({
      success: true,
      message: 'Transação criada (aguardando confirmação)',
      data: result
    });
  } catch (error) {
    console.error('Erro ao criar transação:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao criar transação'
    });
  }
};

const confirmTransaction = async (req, res) => {
  try {
    const { uid } = req.user;
    const { transactionId } = req.params;
    
    const result = await transactionService.confirmTransaction(uid, transactionId);
    
    res.status(200).json({
      success: true,
      message: 'Transação confirmada',
      data: result
    });
  } catch (error) {
    console.error('Erro ao confirmar transação:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao confirmar transação'
    });
  }
};

const getTransactions = async (req, res) => {
  try {
    const { uid } = req.user;
    const filters = req.query;
    
    const transactions = await transactionService.getUserTransactions(uid, filters);
    
    res.status(200).json({
      success: true,
      data: transactions
    });
  } catch (error) {
    console.error('Erro ao buscar transações:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao buscar transações'
    });
  }
};

const deleteTransaction = async (req, res) => {
  try {
    const { uid } = req.user;
    const { transactionId } = req.params;
    
    await transactionService.deleteTransaction(uid, transactionId);
    
    res.status(200).json({
      success: true,
      message: 'Transação deletada com sucesso'
    });
  } catch (error) {
    console.error('Erro ao deletar transação:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao deletar transação'
    });
  }
};

module.exports = {
  createAutoTransaction,
  confirmTransaction,
  getTransactions,
  deleteTransaction
};
