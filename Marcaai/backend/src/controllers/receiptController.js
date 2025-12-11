const receiptService = require('../services/receiptService');

const uploadReceipt = async (req, res) => {
  try {
    const { uid } = req.user;
    const file = req.file;
    const { descricao, transacaoId } = req.body;

    if (!file) {
      return res.status(400).json({
        success: false,
        message: 'Nenhum arquivo enviado'
      });
    }

    const result = await receiptService.uploadReceipt(uid, file, { descricao, transacaoId });

    res.status(201).json({
      success: true,
      message: 'Comprovante enviado com sucesso',
      data: result
    });
  } catch (error) {
    console.error('Erro ao fazer upload:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao fazer upload'
    });
  }
};

const getReceipt = async (req, res) => {
  try {
    const { uid } = req.user;
    const { receiptId } = req.params;

    const receipt = await receiptService.getReceiptById(uid, receiptId);

    res.status(200).json({
      success: true,
      data: receipt
    });
  } catch (error) {
    console.error('Erro ao buscar comprovante:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao buscar comprovante'
    });
  }
};

const getUserReceipts = async (req, res) => {
  try {
    const { uid } = req.user;
    const receipts = await receiptService.getUserReceipts(uid);

    res.status(200).json({
      success: true,
      data: receipts
    });
  } catch (error) {
    console.error('Erro ao buscar comprovantes:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao buscar comprovantes'
    });
  }
};

module.exports = {
  uploadReceipt,
  getReceipt,
  getUserReceipts
};
