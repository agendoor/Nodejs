const dataLayer = require('./dataLayer');

const createAutoTransaction = async (uid, transactionData) => {
  try {
    const {
      texto,
      audioTranscrito,
      comprovanteId,
      dataSugerida,
      valorDetectado,
      valor: valorLegacy,
      categoriaDetectada,
      origem,
      tipo
    } = transactionData;

    const valorFinal = valorDetectado !== undefined ? valorDetectado : valorLegacy;
    const origemFinal = origem || 'manual';
    
    let valor = null;
    if (valorFinal !== undefined && valorFinal !== null) {
      valor = Number(valorFinal);
      if (!Number.isFinite(valor)) {
        throw new Error('Valor da transação inválido');
      }
    } else if (origemFinal === 'manual') {
      throw new Error('Valor da transação é obrigatório para transações manuais');
    }

    let tipoFinal = tipo;
    if (!tipoFinal && valor !== null && Number.isFinite(valor)) {
      tipoFinal = valor < 0 ? 'saida' : 'entrada';
    }

    const statusInicial = origemFinal === 'manual' ? 'confirmado' : 'aguardando_confirmacao';
    
    const transaction = {
      uid,
      texto: texto || audioTranscrito,
      comprovanteId: comprovanteId || null,
      data: dataSugerida || new Date().toISOString(),
      valor: valor,
      categoria: categoriaDetectada || 'outros',
      origem: origemFinal,
      status: statusInicial,
      criadoEm: new Date().toISOString(),
      ...(statusInicial === 'confirmado' && { confirmadoEm: new Date().toISOString() }),
      ...(tipoFinal && { tipo: tipoFinal })
    };

    const result = await dataLayer.createTransaction(uid, transaction);

    await dataLayer.addAuditLog(uid, {
      tipo: 'transacao_criada',
      transacaoId: result.id,
      data: new Date().toISOString(),
      detalhes: transaction
    });

    if (statusInicial === 'confirmado') {
      await dataLayer.addAuditLog(uid, {
        tipo: 'transacao_confirmada',
        transacaoId: result.id,
        data: new Date().toISOString()
      });
    }

    return {
      id: result.id,
      status: statusInicial,
      previa: transaction
    };
  } catch (error) {
    throw error;
  }
};

const confirmTransaction = async (uid, transactionId) => {
  try {
    const transaction = await dataLayer.getTransaction(uid, transactionId);

    if (!transaction) {
      throw new Error('Transação não encontrada');
    }

    await dataLayer.updateTransaction(uid, transactionId, {
      status: 'confirmado',
      confirmadoEm: new Date().toISOString()
    });

    await dataLayer.addAuditLog(uid, {
      tipo: 'transacao_confirmada',
      transacaoId: transactionId,
      data: new Date().toISOString()
    });

    return {
      id: transactionId,
      status: 'confirmado'
    };
  } catch (error) {
    throw error;
  }
};

const getUserTransactions = async (uid, filters = {}) => {
  try {
    return await dataLayer.getTransactions(uid, filters);
  } catch (error) {
    throw error;
  }
};

const deleteTransaction = async (uid, transactionId) => {
  try {
    await dataLayer.deleteTransaction(uid, transactionId);

    await dataLayer.addAuditLog(uid, {
      tipo: 'transacao_deletada',
      transacaoId: transactionId,
      data: new Date().toISOString()
    });
  } catch (error) {
    throw error;
  }
};

const createTransaction = async (uid, transactionData) => {
  try {
    const {
      texto,
      valorDetectado,
      categoriaDetectada,
      dataSugerida,
      origem,
      status,
      tipo
    } = transactionData;

    const valor = Number(valorDetectado);
    if (!Number.isFinite(valor)) {
      throw new Error('Valor da transação inválido ou não fornecido');
    }

    const statusFinal = status || 'confirmado';
    
    let tipoFinal = tipo;
    if (!tipoFinal && Number.isFinite(valor)) {
      tipoFinal = valor < 0 ? 'saida' : 'entrada';
    }
    
    const transaction = {
      uid,
      texto: texto || 'Transação',
      data: dataSugerida || new Date().toISOString(),
      valor: valor,
      categoria: categoriaDetectada || 'outros',
      origem: origem || 'sistema',
      status: statusFinal,
      criadoEm: new Date().toISOString(),
      ...(statusFinal === 'confirmado' && { confirmadoEm: new Date().toISOString() }),
      ...(tipoFinal && { tipo: tipoFinal })
    };

    const result = await dataLayer.createTransaction(uid, transaction);

    await dataLayer.addAuditLog(uid, {
      tipo: 'transacao_criada',
      transacaoId: result.id,
      data: new Date().toISOString(),
      detalhes: transaction
    });

    if (statusFinal === 'confirmado') {
      await dataLayer.addAuditLog(uid, {
        tipo: 'transacao_confirmada',
        transacaoId: result.id,
        data: new Date().toISOString()
      });
    }

    return {
      id: result.id,
      ...transaction
    };
  } catch (error) {
    throw error;
  }
};

module.exports = {
  createAutoTransaction,
  createTransaction,
  confirmTransaction,
  getUserTransactions,
  deleteTransaction
};
