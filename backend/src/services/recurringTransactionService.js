const dataLayer = require('./dataLayer');
const transactionService = require('./transactionService');

const createRecurringTransaction = async (uid, data) => {
  try {
    const { descricao, valor, categoria, frequencia, diaDoMes, diaDaSemana, notificarAntes, diasNotificacao, tipo, isVariavel, ativo } = data;

    if (!descricao || categoria === undefined || !frequencia) {
      throw new Error('Campos obrigatórios: descricao, categoria, frequencia');
    }

    const validFrequencias = ['diario', 'semanal', 'mensal', 'anual'];
    if (!validFrequencias.includes(frequencia)) {
      throw new Error('Frequência inválida. Use: diario, semanal, mensal ou anual');
    }

    const proximaExecucao = calcularProximaExecucao(frequencia, diaDoMes, diaDaSemana, null, true);

    const recurringTransaction = {
      userId: uid,
      descricao,
      valor: parseFloat(valor) || 0,
      categoria,
      frequencia,
      tipo: tipo || 'despesa',
      isVariavel: isVariavel || false,
      diaDoMes: diaDoMes || null,
      diaDaSemana: diaDaSemana || null,
      proximaExecucao,
      ultimaExecucao: null,
      ativo: ativo !== undefined ? ativo : true,
      notificarAntes: notificarAntes || false,
      diasNotificacao: diasNotificacao || 1,
      criadoEm: new Date().toISOString(),
      atualizadoEm: new Date().toISOString()
    };

    const result = await dataLayer.createRecurringTransaction(uid, recurringTransaction);
    return result;
  } catch (error) {
    throw error;
  }
};

const listRecurringTransactions = async (uid) => {
  try {
    const recurring = await dataLayer.getRecurringTransactions(uid);
    return recurring;
  } catch (error) {
    throw error;
  }
};

const getRecurringTransactionById = async (uid, recurringId) => {
  try {
    const recurring = await dataLayer.getRecurringTransactionById(uid, recurringId);
    if (!recurring) {
      throw new Error('Transação recorrente não encontrada');
    }
    return recurring;
  } catch (error) {
    throw error;
  }
};

const updateRecurringTransaction = async (uid, recurringId, data) => {
  try {
    const existing = await getRecurringTransactionById(uid, recurringId);
    
    const updates = {
      ...data,
      atualizadoEm: new Date().toISOString()
    };

    if (data.frequencia || data.diaDoMes || data.diaDaSemana) {
      updates.proximaExecucao = calcularProximaExecucao(
        data.frequencia || existing.frequencia,
        data.diaDoMes !== undefined ? data.diaDoMes : existing.diaDoMes,
        data.diaDaSemana !== undefined ? data.diaDaSemana : existing.diaDaSemana
      );
    }

    await dataLayer.updateRecurringTransaction(uid, recurringId, updates);
    return { id: recurringId, ...existing, ...updates };
  } catch (error) {
    throw error;
  }
};

const deleteRecurringTransaction = async (uid, recurringId) => {
  try {
    await getRecurringTransactionById(uid, recurringId);
    await dataLayer.deleteRecurringTransaction(uid, recurringId);
    return { message: 'Transação recorrente deletada com sucesso' };
  } catch (error) {
    throw error;
  }
};

const toggleRecurringTransaction = async (uid, recurringId) => {
  try {
    const recurring = await getRecurringTransactionById(uid, recurringId);
    const updates = {
      ativo: !recurring.ativo,
      atualizadoEm: new Date().toISOString()
    };
    await dataLayer.updateRecurringTransaction(uid, recurringId, updates);
    return { id: recurringId, ...recurring, ...updates };
  } catch (error) {
    throw error;
  }
};

const processRecurringTransactions = async () => {
  try {
    console.log('🔄 Processando transações recorrentes...');
    const allUsers = await dataLayer.getAllUsersWithRecurring();
    
    let processedCount = 0;
    const now = new Date();

    for (const userId of allUsers) {
      const recurring = await dataLayer.getRecurringTransactions(userId);
      
      for (const rec of recurring) {
        if (!rec.ativo) continue;

        const proximaExecucao = new Date(rec.proximaExecucao);
        
        if (proximaExecucao <= now) {
          await transactionService.createTransaction(userId, {
            texto: `${rec.descricao} (Recorrente)`,
            valorDetectado: rec.valor,
            categoriaDetectada: rec.categoria,
            dataSugerida: now.toISOString(),
            origem: 'recorrente',
            status: 'confirmado'
          });

          const novaProximaExecucao = calcularProximaExecucao(
            rec.frequencia,
            rec.diaDoMes,
            rec.diaDaSemana,
            proximaExecucao
          );

          await dataLayer.updateRecurringTransaction(userId, rec.id, {
            ultimaExecucao: now.toISOString(),
            proximaExecucao: novaProximaExecucao,
            atualizadoEm: now.toISOString()
          });

          processedCount++;
          console.log(`✅ Processada: ${rec.descricao} para usuário ${userId}`);
        }
      }
    }

    console.log(`✅ Total processadas: ${processedCount} transações`);
    return { processedCount };
  } catch (error) {
    console.error('❌ Erro ao processar transações recorrentes:', error);
    throw error;
  }
};

const calcularProximaExecucao = (frequencia, diaDoMes, diaDaSemana, dataBase = null, isNovaConta = false) => {
  const agora = dataBase ? new Date(dataBase) : new Date();
  let proxima = new Date(agora);

  switch (frequencia) {
    case 'diario':
      proxima.setDate(proxima.getDate() + 1);
      proxima.setHours(0, 0, 0, 0);
      break;

    case 'semanal':
      const diaAtual = proxima.getDay();
      const diasParaProximo = (diaDaSemana - diaAtual + 7) % 7 || 7;
      proxima.setDate(proxima.getDate() + diasParaProximo);
      proxima.setHours(0, 0, 0, 0);
      break;

    case 'mensal':
      const diaHoje = agora.getDate();
      const ultimoDiaMesAtual = new Date(agora.getFullYear(), agora.getMonth() + 1, 0).getDate();
      const diaAlvo = Math.min(diaDoMes, ultimoDiaMesAtual);
      
      if (isNovaConta && diaAlvo >= diaHoje) {
        proxima.setDate(diaAlvo);
        proxima.setHours(0, 0, 0, 0);
      } else {
        proxima.setMonth(proxima.getMonth() + 1);
        const ultimoDiaProxMes = new Date(proxima.getFullYear(), proxima.getMonth() + 1, 0).getDate();
        proxima.setDate(Math.min(diaDoMes, ultimoDiaProxMes));
        proxima.setHours(0, 0, 0, 0);
      }
      break;

    case 'anual':
      proxima.setFullYear(proxima.getFullYear() + 1);
      proxima.setHours(0, 0, 0, 0);
      break;

    default:
      throw new Error('Frequência inválida');
  }

  return proxima.toISOString();
};

const findVariableRecurringByDescription = async (uid, description, category) => {
  try {
    const recurring = await dataLayer.getRecurringTransactions(uid);
    const lowerDescription = description.toLowerCase().trim();
    const lowerCategory = category?.toLowerCase().trim() || '';
    
    const variableRecurring = recurring.filter(r => {
      if (!r.ativo || !r.isVariavel) return false;
      if (r.tipo === 'receita') return false;
      
      const recDescLower = (r.descricao || '').toLowerCase();
      const recCatLower = (r.categoria || '').toLowerCase();
      
      if (lowerDescription.includes(recDescLower) || recDescLower.includes(lowerDescription)) {
        return true;
      }
      
      if (lowerCategory && (lowerCategory.includes(recCatLower) || recCatLower.includes(lowerCategory))) {
        return true;
      }
      
      const commonMappings = {
        'água': ['agua', 'água', 'sabesp', 'copasa', 'sanepar', 'conta de água', 'conta de agua'],
        'luz': ['luz', 'energia', 'eletricidade', 'conta de luz', 'enel', 'cpfl', 'cemig', 'light', 'elektro'],
        'internet': ['internet', 'wifi', 'net', 'vivo fibra', 'oi fibra', 'claro internet'],
        'telefone': ['telefone', 'celular', 'vivo', 'claro', 'tim', 'oi'],
        'aluguel': ['aluguel', 'moradia', 'apartamento'],
        'condomínio': ['condomínio', 'condominio', 'taxa condominial'],
        'gás': ['gás', 'gas', 'comgas', 'gas natural'],
        'tv': ['tv', 'televisão', 'tv a cabo', 'netflix', 'streaming'],
        'academia': ['academia', 'gym', 'smart fit', 'bio ritmo'],
        'seguro': ['seguro', 'seguro auto', 'seguro carro', 'seguro residencial'],
        'plano de saúde': ['plano de saúde', 'plano de saude', 'unimed', 'amil', 'sulamerica'],
        'escola': ['escola', 'mensalidade', 'faculdade', 'curso']
      };
      
      for (const [key, variations] of Object.entries(commonMappings)) {
        const matchesRecurring = variations.some(v => recDescLower.includes(v) || v.includes(recDescLower));
        const matchesInput = variations.some(v => lowerDescription.includes(v) || v.includes(lowerDescription));
        
        if (matchesRecurring && matchesInput) {
          return true;
        }
      }
      
      return false;
    });
    
    return variableRecurring;
  } catch (error) {
    console.error('Erro ao buscar recorrentes variáveis:', error);
    return [];
  }
};

const registerVariableRecurringValue = async (uid, recurringId, value, date = null) => {
  try {
    const recurring = await getRecurringTransactionById(uid, recurringId);
    
    if (!recurring) {
      throw new Error('Transação recorrente não encontrada');
    }
    
    const transactionDate = date || new Date().toISOString();
    
    const isExpense = recurring.tipo !== 'receita';
    const valorFinal = isExpense ? -Math.abs(value) : Math.abs(value);
    
    const transactionData = {
      uid,
      descricao: `${recurring.descricao} (Conta do mês)`,
      tipo: isExpense ? 'despesa' : 'receita',
      valor: valorFinal,
      data: transactionDate,
      categoria: recurring.categoria || 'Moradia',
      categoriaId: recurring.categoriaId || null,
      origem: 'whatsapp',
      status: 'concluído',
      recurringId: recurringId,
      criadoEm: new Date().toISOString()
    };
    
    const transaction = await dataLayer.createTransaction(uid, transactionData);
    
    const now = new Date();
    const novaProximaExecucao = calcularProximaExecucao(
      recurring.frequencia,
      recurring.diaDoMes,
      recurring.diaDaSemana,
      now
    );
    
    await dataLayer.updateRecurringTransaction(uid, recurringId, {
      ultimaExecucao: now.toISOString(),
      proximaExecucao: novaProximaExecucao,
      atualizadoEm: now.toISOString()
    });
    
    return {
      success: true,
      transaction: { id: transaction.id, ...transactionData },
      recurring,
      message: `Valor de R$ ${value.toFixed(2)} registrado para ${recurring.descricao}`
    };
  } catch (error) {
    console.error('Erro ao registrar valor da recorrente variável:', error);
    throw error;
  }
};

const updateVariableRecurringValue = async (uid, recurringId, value) => {
  try {
    const recurring = await getRecurringTransactionById(uid, recurringId);
    
    if (!recurring) {
      throw new Error('Transação recorrente não encontrada');
    }
    
    const now = new Date();
    const valorAtualizado = Math.abs(value);
    
    await dataLayer.updateRecurringTransaction(uid, recurringId, {
      valorPendente: valorAtualizado,
      valorInformadoEm: now.toISOString(),
      atualizadoEm: now.toISOString()
    });
    
    return {
      success: true,
      recurring: { ...recurring, valorPendente: valorAtualizado },
      message: `Valor de R$ ${valorAtualizado.toFixed(2)} informado para ${recurring.descricao}. Aguardando confirmação de pagamento.`
    };
  } catch (error) {
    console.error('Erro ao atualizar valor da recorrente variável:', error);
    throw error;
  }
};

const markVariableRecurringAsPaid = async (uid, recurringId, value = null, date = null) => {
  try {
    const recurring = await getRecurringTransactionById(uid, recurringId);
    
    if (!recurring) {
      throw new Error('Transação recorrente não encontrada');
    }
    
    const valorFinal = value || recurring.valorPendente || recurring.valor;
    
    if (!valorFinal || valorFinal <= 0) {
      throw new Error('Valor não informado. Informe o valor primeiro.');
    }
    
    const transactionDate = date || new Date().toISOString();
    
    const isExpense = recurring.tipo !== 'receita';
    const valorTransacao = isExpense ? -Math.abs(valorFinal) : Math.abs(valorFinal);
    
    const transactionData = {
      uid,
      descricao: `${recurring.descricao} (Conta do mês)`,
      tipo: isExpense ? 'despesa' : 'receita',
      valor: valorTransacao,
      data: transactionDate,
      categoria: recurring.categoria || 'Moradia',
      categoriaId: recurring.categoriaId || null,
      origem: 'whatsapp',
      status: 'concluído',
      recurringId: recurringId,
      criadoEm: new Date().toISOString()
    };
    
    const transaction = await dataLayer.createTransaction(uid, transactionData);
    
    const now = new Date();
    const novaProximaExecucao = calcularProximaExecucao(
      recurring.frequencia,
      recurring.diaDoMes,
      recurring.diaDaSemana,
      now
    );
    
    await dataLayer.updateRecurringTransaction(uid, recurringId, {
      ultimaExecucao: now.toISOString(),
      proximaExecucao: novaProximaExecucao,
      valorPendente: null,
      valorInformadoEm: null,
      atualizadoEm: now.toISOString()
    });
    
    return {
      success: true,
      transaction: { id: transaction.id, ...transactionData },
      recurring,
      message: `Pagamento de R$ ${valorFinal.toFixed(2)} confirmado para ${recurring.descricao}`
    };
  } catch (error) {
    console.error('Erro ao marcar recorrente como paga:', error);
    throw error;
  }
};

module.exports = {
  createRecurringTransaction,
  listRecurringTransactions,
  getRecurringTransactionById,
  updateRecurringTransaction,
  deleteRecurringTransaction,
  toggleRecurringTransaction,
  processRecurringTransactions,
  calcularProximaExecucao,
  findVariableRecurringByDescription,
  registerVariableRecurringValue,
  updateVariableRecurringValue,
  markVariableRecurringAsPaid
};
