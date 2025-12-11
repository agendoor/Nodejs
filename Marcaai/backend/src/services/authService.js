const dataLayer = require('./dataLayer');

const createUser = async (userData) => {
  try {
    const { email, password, nome, telefone, cpf } = userData;

    if (await checkEmailExists(email)) {
      throw new Error('Email já cadastrado');
    }

    const userRecord = await dataLayer.createAuthUser(email, password, nome, telefone);

    await dataLayer.createUser(userRecord.uid, {
      nome,
      email,
      telefone,
      cpf,
      criadoEm: new Date().toISOString(),
      ativo: true
    });

    return {
      uid: userRecord.uid,
      email: userRecord.email || email,
      nome
    };
  } catch (error) {
    throw error;
  }
};

const updateUserProfile = async (uid, profileData, userEmail = null) => {
  try {
    const {
      nome,
      telefone,
      cpf,
      rendaMensal,
      quantidadeContas,
      objetivoPrincipal,
      preferenciaNotificacoes,
      metaDistribuicao,
      metaGastosFixos,
      tipoTrabalho,
      fontesRenda,
      clientesRecorrentes
    } = profileData;

    if (metaDistribuicao) {
      const total = Object.values(metaDistribuicao).reduce((sum, val) => sum + val, 0);
      if (Math.abs(total - 100) > 0.01) {
        throw new Error('A soma das porcentagens deve ser 100%');
      }
    }

    let existingUser = await dataLayer.getUser(uid);
    
    if (!existingUser) {
      console.log(`📝 Criando perfil no registro para UID: ${uid}`);
      const newUserData = {
        nome: nome || userEmail?.split('@')[0] || 'Usuário',
        email: userEmail || '',
        telefone: telefone || '',
        cpf: cpf || '',
        criadoEm: new Date().toISOString(),
        ativo: true,
        perfilCompleto: false
      };
      await dataLayer.createUser(uid, newUserData);
      existingUser = newUserData;
    }

    const userUpdates = {
      atualizadoEm: new Date().toISOString()
    };
    
    if (nome !== undefined) userUpdates.nome = nome;
    if (telefone !== undefined) userUpdates.telefone = telefone;
    if (cpf !== undefined) userUpdates.cpf = cpf;
    if (rendaMensal !== undefined || metaDistribuicao !== undefined) {
      userUpdates.perfilCompleto = true;
    }

    await dataLayer.updateUser(uid, userUpdates);

    if (rendaMensal !== undefined || preferenciaNotificacoes !== undefined || metaDistribuicao !== undefined || metaGastosFixos !== undefined || tipoTrabalho !== undefined || fontesRenda !== undefined) {
      const existingSettings = await dataLayer.getFinancialSettings(uid);
      
      const financialUpdates = {
        ...(existingSettings || {}),
        atualizadoEm: new Date().toISOString()
      };
      
      if (rendaMensal !== undefined) financialUpdates.rendaMensal = rendaMensal;
      if (quantidadeContas !== undefined) financialUpdates.quantidadeContas = quantidadeContas;
      if (objetivoPrincipal !== undefined) financialUpdates.objetivoPrincipal = objetivoPrincipal;
      if (preferenciaNotificacoes !== undefined) financialUpdates.preferenciaNotificacoes = preferenciaNotificacoes;
      if (metaGastosFixos !== undefined) financialUpdates.metaGastosFixos = metaGastosFixos;
      if (tipoTrabalho !== undefined) {
        if (!['clt', 'autonomo'].includes(tipoTrabalho)) {
          throw new Error('Tipo de trabalho inválido. Use: clt ou autonomo');
        }
        financialUpdates.tipoTrabalho = tipoTrabalho;
      }
      if (fontesRenda !== undefined) {
        if (!Array.isArray(fontesRenda)) {
          throw new Error('fontesRenda deve ser um array');
        }
        financialUpdates.fontesRenda = fontesRenda.map(f => ({
          tipo: String(f.tipo || ''),
          nome: String(f.nome || ''),
          valor: parseFloat(f.valor) || 0,
          diaRecebimento: f.diaRecebimento ? parseInt(f.diaRecebimento) : null
        }));
      }
      if (clientesRecorrentes !== undefined) {
        if (!Array.isArray(clientesRecorrentes)) {
          throw new Error('clientesRecorrentes deve ser um array');
        }
        financialUpdates.clientesRecorrentes = clientesRecorrentes
          .filter(c => c.nome && c.valorMedio)
          .map(c => ({
            nome: String(c.nome || '').trim(),
            valorMedio: parseFloat(c.valorMedio) || 0,
            frequencia: ['semanal', 'quinzenal', 'mensal', 'eventual'].includes(c.frequencia) ? c.frequencia : 'mensal'
          }));
      }
      if (metaDistribuicao !== undefined) {
        financialUpdates.metaDistribuicao = metaDistribuicao;
      } else if (!existingSettings?.metaDistribuicao) {
        financialUpdates.metaDistribuicao = {
          fixos: 50,
          variaveis: 30,
          extra: 10,
          investimentos: 10
        };
      }
      
      if (!existingSettings) {
        financialUpdates.criadoEm = new Date().toISOString();
      }
      
      await dataLayer.createFinancialSettings(uid, financialUpdates);
    }

    return {
      success: true,
      message: 'Perfil atualizado com sucesso'
    };
  } catch (error) {
    throw error;
  }
};

const getUserById = async (uid, userInfo = null) => {
  try {
    let user = await dataLayer.getUser(uid);
    
    if (!user && userInfo) {
      console.log(`📝 Criando perfil automaticamente para: ${userInfo.email}`);
      const newUserData = {
        nome: userInfo.name || userInfo.email?.split('@')[0] || 'Usuário',
        email: userInfo.email || '',
        telefone: userInfo.phone_number || '',
        criadoEm: new Date().toISOString(),
        ativo: true,
        perfilCompleto: false
      };
      
      await dataLayer.createUser(uid, newUserData);
      user = newUserData;
    }
    
    if (!user) {
      throw new Error('Usuário não encontrado');
    }

    const financialSettings = await dataLayer.getFinancialSettings(uid);
    
    return {
      ...user,
      financialSettings
    };
  } catch (error) {
    throw error;
  }
};

const checkEmailExists = async (email) => {
  try {
    const user = await dataLayer.getUserByEmail(email);
    return !!user;
  } catch (error) {
    return false;
  }
};

const deleteUserAccount = async (uid) => {
  try {
    console.log(`🗑️ Iniciando exclusão de conta para UID: ${uid}`);
    
    await dataLayer.deleteUserTransactions(uid);
    console.log(`✅ Transações excluídas`);
    
    await dataLayer.deleteUserRecurringTransactions(uid);
    console.log(`✅ Transações recorrentes excluídas`);
    
    await dataLayer.deleteUserCategories(uid);
    console.log(`✅ Categorias excluídas`);
    
    await dataLayer.deleteUserAccounts(uid);
    console.log(`✅ Contas excluídas`);
    
    await dataLayer.deleteUserReceipts(uid);
    console.log(`✅ Comprovantes excluídos`);
    
    await dataLayer.deleteUserPushSubscriptions(uid);
    console.log(`✅ Inscrições push excluídas`);
    
    await dataLayer.deleteFinancialSettings(uid);
    console.log(`✅ Configurações financeiras excluídas`);
    
    await dataLayer.deleteUser(uid);
    console.log(`✅ Dados do usuário excluídos`);
    
    try {
      await dataLayer.deleteAuthUser(uid);
      console.log(`✅ Usuário removido da autenticação`);
    } catch (authError) {
      console.log(`⚠️ Não foi possível remover da autenticação (pode ser Firebase Auth externo):`, authError.message);
    }
    
    console.log(`🎉 Conta excluída com sucesso: ${uid}`);
    return { success: true };
  } catch (error) {
    console.error(`❌ Erro ao excluir conta: ${error.message}`);
    throw error;
  }
};

module.exports = {
  createUser,
  updateUserProfile,
  getUserById,
  checkEmailExists,
  deleteUserAccount
};
