const recurringTransactionService = require('../services/recurringTransactionService');

const create = async (req, res) => {
  try {
    const { uid } = req.user;
    const result = await recurringTransactionService.createRecurringTransaction(uid, req.body);
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    console.error('Erro ao criar transação recorrente:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

const list = async (req, res) => {
  try {
    const { uid } = req.user;
    const result = await recurringTransactionService.listRecurringTransactions(uid);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('Erro ao listar transações recorrentes:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const getById = async (req, res) => {
  try {
    const { uid } = req.user;
    const { id } = req.params;
    const result = await recurringTransactionService.getRecurringTransactionById(uid, id);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('Erro ao buscar transação recorrente:', error);
    res.status(404).json({ success: false, message: error.message });
  }
};

const update = async (req, res) => {
  try {
    const { uid } = req.user;
    const { id } = req.params;
    const result = await recurringTransactionService.updateRecurringTransaction(uid, id, req.body);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('Erro ao atualizar transação recorrente:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

const remove = async (req, res) => {
  try {
    const { uid } = req.user;
    const { id } = req.params;
    const result = await recurringTransactionService.deleteRecurringTransaction(uid, id);
    res.status(200).json({ success: true, message: result.message });
  } catch (error) {
    console.error('Erro ao deletar transação recorrente:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

const toggle = async (req, res) => {
  try {
    const { uid } = req.user;
    const { id } = req.params;
    const result = await recurringTransactionService.toggleRecurringTransaction(uid, id);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    console.error('Erro ao alternar transação recorrente:', error);
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  create,
  list,
  getById,
  update,
  remove,
  toggle
};
