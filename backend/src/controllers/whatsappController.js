const whatsappService = require('../services/whatsappService');
const twilioWhatsappService = require('../services/twilioWhatsappService');
const transcriptionService = require('../services/transcriptionService');
const whatsappPhoneService = require('../services/whatsappPhoneService');
const whatsappInteractiveService = require('../services/whatsappInteractiveService');
const conversationStateService = require('../services/conversationStateService');
const queryParserService = require('../services/queryParserService');
const categoryService = require('../services/categoryService');
const recurringParserService = require('../services/recurringParserService');
const recurringTransactionService = require('../services/recurringTransactionService');
const insightsService = require('../services/insightsService');
const learningService = require('../services/learningService');
const dataLayer = require('../services/dataLayer');
const MessagingResponse = require('twilio').twiml.MessagingResponse;

const processedMessages = new Map();
const MESSAGE_CACHE_TTL = 5 * 60 * 1000;
const MAX_CACHE_SIZE = 1000;

function isMessageProcessed(messageId) {
  if (processedMessages.has(messageId)) {
    return true;
  }
  
  if (processedMessages.size >= MAX_CACHE_SIZE) {
    const oldestKey = processedMessages.keys().next().value;
    processedMessages.delete(oldestKey);
  }
  
  processedMessages.set(messageId, Date.now());
  
  setTimeout(() => {
    processedMessages.delete(messageId);
  }, MESSAGE_CACHE_TTL);
  
  return false;
}

const handleMetaWebhook = async (req, res) => {
  try {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (req.method === 'GET') {
      const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN || 'meu_token_secreto_123';
      
      if (mode === 'subscribe' && token === VERIFY_TOKEN) {
        console.log('✅ Webhook Meta verificado com sucesso!');
        return res.status(200).send(challenge);
      } else {
        console.log('❌ Falha na verificação do webhook Meta');
        return res.sendStatus(403);
      }
    }

    const body = req.body;
    
    if (body.object === 'whatsapp_business_account') {
      const entry = body.entry?.[0];
      const changes = entry?.changes?.[0];
      const value = changes?.value;
      
      if (value?.statuses) {
        console.log('📊 Notificação de status ignorada (delivered/read/sent)');
        return res.sendStatus(200);
      }
      
      if (value?.messages) {
        const message = value.messages[0];
        const from = message.from;
        const messageId = message.id;
        const messageType = message.type;
        
        if (isMessageProcessed(messageId)) {
          console.log(`⚠️ Mensagem ${messageId} já processada, ignorando duplicata`);
          return res.sendStatus(200);
        }
        
        console.log('📱 Mensagem recebida via Meta WhatsApp:');
        console.log(`   De: ${from}`);
        console.log(`   Message ID: ${messageId}`);
        console.log(`   Tipo: ${messageType}`);

        const userResult = await whatsappPhoneService.getOrCreateUserByPhone(from);
        
        if (!userResult) {
          console.log(`📝 Usuário não identificado. Enviando link de cadastro...`);
          const signupLink = `${process.env.FRONTEND_URL || 'https://marcaai-ten.vercel.app'}/auth/register`;
          const responseText = `Olá! 👋\n\nBem-vindo ao *MarcaAI* - Sistema Financeiro Inteligente!\n\nPara começar a usar, faça seu cadastro:\n\n🔗 ${signupLink}\n\nDepois de criar sua conta, você poderá:\n• 📝 Registrar despesas e receitas por áudio ou texto\n• 📊 Consultar seus gastos por categoria e período\n• 💰 Acompanhar seu saldo em tempo real\n\n💡 Dúvidas? Digite "ajuda"`;
          
          try {
            await whatsappService.sendTextMessage(from, responseText);
            console.log('✅ Link de cadastro enviado com sucesso para:', from);
          } catch (error) {
            console.error('❌ Erro ao enviar link de cadastro:', error.message);
          }
          
          return res.sendStatus(200);
        }

        const { uid, tipo, dependente, nome } = userResult;
        console.log(`👤 UID: ${uid} | Tipo: ${tipo} | Nome: ${nome || 'N/A'}`);
        if (dependente) {
          console.log(`👥 Dependente: ${dependente.nome} (ID: ${dependente.id})`);
        }
        
        await processUserMessage(from, uid, message, messageType, { tipo, dependente, nome });
      }
      
      return res.sendStatus(200);
    }
    
    res.sendStatus(404);
  } catch (error) {
    console.error('❌ Erro ao processar webhook Meta:', error);
    res.sendStatus(500);
  }
};

async function checkAndSendWelcomeMessage(from, uid) {
  try {
    const userData = await dataLayer.getUser(uid);
    
    if (userData && !userData.whatsappWelcomeSent) {
      const welcomeMessage = `🎉 *Bem-vindo ao MarcaAI!*

Olá${userData.nome ? `, ${userData.nome}` : ''}! Seu cadastro foi concluído com sucesso!

📱 *Como usar:*

💬 *Registrar gastos:*
• "Gastei 50 reais com almoço"
• "Paguei 150 de conta de luz"
• "Comprei 80 no mercado"

💰 *Registrar receitas:*
• "Recebi 3500 de salário"
• "Ganhei 200 de freelance"

🔁 *Despesas recorrentes:*
• "Cadastrar conta fixa de aluguel 1500 dia 5"
• "Criar recorrente internet 120 todo dia 10"
• "Adicionar conta mensal de luz variável dia 15"

📊 *Consultas:*
• "Quanto gastei esse mês?"
• "Qual meu saldo?"
• "Gastos com alimentação"

🎙️ *Dica:* Você também pode enviar áudios!

━━━━━━━━━━━━━━━━━━━━━
Comece agora! Envie sua primeira despesa ou receita 😊`;

      await whatsappService.sendTextMessage(from, welcomeMessage);
      
      await dataLayer.updateUser(uid, { 
        whatsappWelcomeSent: true,
        whatsappWelcomeSentAt: new Date().toISOString()
      });
      
      console.log(`✅ Mensagem de boas-vindas enviada para usuário ${uid}`);
      return true;
    }
    return false;
  } catch (error) {
    console.error('❌ Erro ao verificar/enviar mensagem de boas-vindas:', error);
    return false;
  }
}

async function processUserMessage(from, uid, message, messageType, userInfo = {}) {
  try {
    if (userInfo.tipo === 'titular') {
      await checkAndSendWelcomeMessage(from, uid);
    }
    
    if (messageType === 'interactive') {
      await handleInteractiveResponse(from, uid, message, userInfo);
      return;
    }

    const pendingState = conversationStateService.getState(from);
    
    if (pendingState?.type === 'waiting_new_category' && messageType === 'text') {
      await handleNewCategoryInput(from, uid, message.text?.body, pendingState);
      return;
    }

    if (pendingState?.type === 'waiting_new_value' && messageType === 'text') {
      await handleNewValueInput(from, uid, message.text?.body, pendingState);
      return;
    }

    if (pendingState?.type === 'waiting_new_date' && messageType === 'text') {
      await handleNewDateInput(from, uid, message.text?.body, pendingState);
      return;
    }

    // Handler para edição de valor em múltiplas transações
    if (pendingState?.type === 'editing_multi_value' && messageType === 'text') {
      await handleMultiValueInput(from, uid, message.text?.body, pendingState);
      return;
    }

    // Handler para edição de data em múltiplas transações
    if (pendingState?.type === 'editing_multi_date' && messageType === 'text') {
      await handleMultiDateInput(from, uid, message.text?.body, pendingState);
      return;
    }

    if (pendingState?.type === 'pending_recurring') {
      const textContent = messageType === 'audio' 
        ? await transcribeAudioMessage(message) 
        : message.text?.body || '';
      await handlePendingRecurringResponse(from, uid, textContent, pendingState);
      return;
    }

    if (messageType === 'audio') {
      await handleAudioMessage(from, uid, message, userInfo);
      return;
    }

    if (messageType === 'text') {
      await handleTextMessage(from, uid, message.text?.body || '', userInfo);
      return;
    }

    await whatsappService.sendTextMessage(from, `Tipo de mensagem "${messageType}" não suportado.\n\n🎙️ Envie áudio ou texto!`);
  } catch (error) {
    console.error('❌ Erro ao processar mensagem:', error);
    await whatsappService.sendTextMessage(from, '❌ Desculpe, ocorreu um erro. Tente novamente.');
  }
}

async function transcribeAudioMessage(message) {
  try {
    const audioId = message.audio?.id;
    const audioUrl = await whatsappService.getMediaUrl(audioId);
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const transcriptionService = require('../services/transcriptionService');
    const result = await transcriptionService.transcribeFromUrl(audioUrl, { 'Authorization': `Bearer ${accessToken}` });
    return result.text || '';
  } catch (error) {
    console.error('Erro ao transcrever áudio:', error);
    return '';
  }
}

async function handlePendingRecurringResponse(from, uid, text, pendingState) {
  const { recurring, missingField } = pendingState;
  const lowerText = text.toLowerCase().trim();

  if (missingField === 'descricao') {
    const trimmedText = text.trim();
    recurring.descricao = trimmedText.charAt(0).toUpperCase() + trimmedText.slice(1);
  } else if (missingField === 'diaDoMes') {
    const day = recurringParserService.extractDay(lowerText) || parseInt(text.match(/\d+/)?.[0]);
    if (day && day >= 1 && day <= 31) {
      recurring.diaDoMes = day;
    } else {
      await whatsappService.sendTextMessage(from, '❌ Dia inválido. Digite um número entre 1 e 31:');
      return;
    }
  } else if (missingField === 'valor') {
    if (lowerText.includes('variavel') || lowerText.includes('variável') || lowerText.includes('muda')) {
      recurring.isVariavel = true;
      recurring.valor = 0;
    } else {
      const valor = recurringParserService.extractValue(lowerText) || parseFloat(text.replace(/[^\d.,]/g, '').replace(',', '.'));
      if (valor && valor > 0) {
        recurring.valor = valor;
      } else {
        await whatsappService.sendTextMessage(from, '❌ Valor inválido. Digite o valor (ex: 150) ou "variável":');
        return;
      }
    }
  }

  const notifDays = recurringParserService.extractNotificationDays(lowerText);
  if (notifDays) {
    recurring.diasNotificacao = notifDays;
  }

  const nextMissing = getNextMissingField(recurring);
  
  if (nextMissing) {
    const messages = {
      descricao: '📋 Qual é o nome da conta? (ex: Aluguel, Internet)',
      diaDoMes: '📅 Qual dia do mês ela vence? (ex: 10)',
      valor: '💰 Qual é o valor? (ou diga "variável" se muda todo mês)'
    };
    conversationStateService.setPendingRecurring(from, uid, recurring, nextMissing);
    await whatsappService.sendTextMessage(from, messages[nextMissing]);
  } else {
    const result = await recurringParserService.processCompleteRecurring(uid, recurring);
    conversationStateService.clearState(from);
    
    if (result.success) {
      await whatsappService.sendTextMessage(from, recurringParserService.formatConfirmationMessage(recurring));
    } else {
      await whatsappService.sendTextMessage(from, '❌ Erro ao cadastrar conta recorrente. Tente novamente.');
    }
  }
}

function getNextMissingField(recurring) {
  if (!recurring.descricao) return 'descricao';
  if (!recurring.diaDoMes) return 'diaDoMes';
  if (!recurring.valor && recurring.valor !== 0 && !recurring.isVariavel) return 'valor';
  return null;
}

async function handleInteractiveResponse(from, uid, message) {
  const interactive = message.interactive;
  let selectedId = '';
  let selectedTitle = '';

  if (interactive?.type === 'button_reply') {
    selectedId = interactive.button_reply?.id || '';
    selectedTitle = interactive.button_reply?.title || '';
  } else if (interactive?.type === 'list_reply') {
    selectedId = interactive.list_reply?.id || '';
    selectedTitle = interactive.list_reply?.title || '';
  }

  console.log(`🔘 Resposta interativa: ID=${selectedId}, Título=${selectedTitle}`);

  if (selectedId === 'confirm_yes') {
    await handleConfirmYes(from, uid);
    return;
  }

  if (selectedId === 'confirm_no') {
    await handleConfirmNo(from, uid);
    return;
  }

  if (selectedId === 'confirm_edit') {
    await handleConfirmEdit(from, uid);
    return;
  }

  // Handlers para confirmação múltipla
  if (selectedId === 'multi_confirm_yes') {
    await handleMultiConfirmYes(from, uid);
    return;
  }

  if (selectedId === 'multi_confirm_no') {
    await handleMultiConfirmNo(from, uid);
    return;
  }

  if (selectedId === 'multi_confirm_edit') {
    await handleMultiConfirmEdit(from, uid);
    return;
  }

  if (selectedId.startsWith('multi_edit_')) {
    const editIndex = parseInt(selectedId.replace('multi_edit_', ''));
    await handleMultiEditSelection(from, uid, editIndex);
    return;
  }

  if (selectedId === 'edit_category') {
    await handleEditCategory(from, uid);
    return;
  }

  if (selectedId === 'edit_value') {
    await handleEditValue(from, uid);
    return;
  }

  if (selectedId === 'edit_date') {
    await handleEditDate(from, uid);
    return;
  }

  if (selectedId.startsWith('cat_')) {
    await handleCategorySelection(from, uid, selectedId, selectedTitle);
    return;
  }

  if (selectedId.startsWith('subcat_')) {
    await handleSubcategorySelection(from, uid, selectedId, selectedTitle);
    return;
  }

  if (selectedId.startsWith('query_')) {
    await handleQueryCategorySelection(from, uid, selectedId, selectedTitle);
    return;
  }

  if (selectedId.startsWith('var_rec_value_')) {
    await handleVariableRecurringValueOnly(from, uid, selectedId);
    return;
  }

  if (selectedId.startsWith('var_rec_paid_')) {
    await handleVariableRecurringPaid(from, uid, selectedId);
    return;
  }

  if (selectedId === 'var_rec_new') {
    await handleVariableRecurringNew(from, uid);
    return;
  }

  if (selectedId === 'var_rec_cancel') {
    await handleVariableRecurringCancel(from, uid);
    return;
  }

  await whatsappService.sendTextMessage(from, '❌ Não entendi sua seleção. Tente novamente.');
}

async function handleConfirmYes(from, uid) {
  const pendingState = conversationStateService.getPendingConfirmation(from);
  
  if (!pendingState) {
    await whatsappService.sendTextMessage(from, '⚠️ Não há transação pendente. Envie uma nova movimentação.');
    return;
  }

  const { transaction, detectedCategory, originalText } = pendingState;
  
  const finalTransaction = {
    ...transaction,
    categoria: detectedCategory?.category?.name || 'Outros',
    categoriaId: detectedCategory?.category?.id || 'outros',
    subcategoria: detectedCategory?.subcategory?.name || null,
    subcategoriaId: detectedCategory?.subcategory?.id || null,
    status: 'concluído'
  };

  await dataLayer.createTransaction(uid, finalTransaction);
  
  if (originalText && detectedCategory?.category) {
    try {
      await learningService.learnFromUserChoice(
        uid,
        originalText,
        detectedCategory.category,
        detectedCategory.subcategory
      );
    } catch (error) {
      console.error('Erro no aprendizado:', error);
    }
  }
  
  conversationStateService.clearState(from);

  const isExpense = transaction.tipo === 'despesa';
  const emoji = isExpense ? '💸' : '💵';
  const typeLabel = isExpense ? 'Despesa Registrada' : 'Receita Registrada';
  
  let categoryDisplay = detectedCategory?.subcategory 
    ? `${detectedCategory.subcategory.name} (${detectedCategory.category.name})`
    : detectedCategory?.category?.name || 'Outros';

  let responseText = `✅ *${typeLabel}*\n\n${emoji} ${transaction.descricao}\n💰 R$ ${Math.abs(transaction.valor).toFixed(2)}\n📁 ${categoryDisplay}`;

  if (transaction.registradoPor && transaction.registradoPor.tipo === 'dependente') {
    responseText += `\n👤 Por: ${transaction.registradoPor.nome}`;
  }

  if (isExpense) {
    try {
      const metasProgress = await insightsService.getMetasProgress(uid);
      if (metasProgress.rendaMensal > 0) {
        const percentualTotal = metasProgress.percentualTotal;
        const metaFixos = metasProgress.metas.fixos || 50;
        
        responseText += `\n\n━━━━━━━━━━━━━━━━━━━━━`;
        responseText += `\n📊 Gastos: ${percentualTotal.toFixed(1)}% da renda`;
        
        if (percentualTotal > metaFixos) {
          responseText += `\n⚠️ Meta de ${metaFixos}% ultrapassada!`;
        } else {
          const disponivel = metaFixos - percentualTotal;
          responseText += `\n💚 Meta OK (${disponivel.toFixed(1)}% disponível)`;
        }
      }
    } catch (error) {
      console.log('Erro ao obter metas:', error.message);
    }
  }

  await whatsappService.sendTextMessage(from, responseText);
}

async function handleConfirmNo(from, uid) {
  conversationStateService.clearState(from);
  await whatsappService.sendTextMessage(from, '❌ Transação cancelada.\n\nEnvie uma nova mensagem quando quiser registrar.');
}

async function handleMultiConfirmYes(from, uid) {
  const pendingState = conversationStateService.getPendingMultiConfirmation(from);
  
  if (!pendingState) {
    await whatsappService.sendTextMessage(from, '⚠️ Não há transações pendentes. Envie uma nova movimentação.');
    return;
  }

  const { transactions, detectedCategories } = pendingState;
  
  let totalDespesas = 0;
  let totalReceitas = 0;
  let registeredCount = 0;
  
  for (let i = 0; i < transactions.length; i++) {
    const transaction = transactions[i];
    const detectedCategory = detectedCategories[i];
    
    const finalTransaction = {
      ...transaction,
      categoria: detectedCategory?.category?.name || 'Outros',
      categoriaId: detectedCategory?.category?.id || 'outros',
      subcategoria: detectedCategory?.subcategory?.name || null,
      subcategoriaId: detectedCategory?.subcategory?.id || null,
      status: 'concluído'
    };

    await dataLayer.createTransaction(uid, finalTransaction);
    registeredCount++;
    
    if (transaction.tipo === 'despesa') {
      totalDespesas += Math.abs(transaction.valor);
    } else {
      totalReceitas += Math.abs(transaction.valor);
    }
  }
  
  conversationStateService.clearState(from);

  let responseText = `✅ *${registeredCount} Transações Registradas*\n\n`;
  
  if (totalDespesas > 0) {
    responseText += `💸 Total Despesas: R$ ${totalDespesas.toFixed(2)}\n`;
  }
  if (totalReceitas > 0) {
    responseText += `💵 Total Receitas: R$ ${totalReceitas.toFixed(2)}\n`;
  }
  
  responseText += `\n_Todos os lançamentos foram salvos!_`;

  if (totalDespesas > 0) {
    try {
      const metasProgress = await insightsService.getMetasProgress(uid);
      if (metasProgress.rendaMensal > 0) {
        const percentualTotal = metasProgress.percentualTotal;
        const metaFixos = metasProgress.metas.fixos || 50;
        
        responseText += `\n\n━━━━━━━━━━━━━━━━━━━━━`;
        responseText += `\n📊 Gastos: ${percentualTotal.toFixed(1)}% da renda`;
        
        if (percentualTotal > metaFixos) {
          responseText += `\n⚠️ Meta de ${metaFixos}% ultrapassada!`;
        } else {
          const disponivel = metaFixos - percentualTotal;
          responseText += `\n💚 Meta OK (${disponivel.toFixed(1)}% disponível)`;
        }
      }
    } catch (error) {
      console.log('Erro ao obter metas:', error.message);
    }
  }

  await whatsappService.sendTextMessage(from, responseText);
}

async function handleMultiConfirmNo(from, uid) {
  conversationStateService.clearState(from);
  await whatsappService.sendTextMessage(from, '❌ Todos os lançamentos foram cancelados.\n\nEnvie uma nova mensagem quando quiser registrar.');
}

async function handleMultiConfirmEdit(from, uid) {
  const pendingState = conversationStateService.getPendingMultiConfirmation(from);
  
  if (!pendingState) {
    await whatsappService.sendTextMessage(from, '⚠️ Não há transações pendentes.');
    return;
  }

  const { transactions, detectedCategories } = pendingState;

  try {
    await whatsappInteractiveService.sendMultiEditSelection(from, transactions, detectedCategories);
  } catch (error) {
    console.error('Erro ao enviar lista de edição:', error);
    await whatsappService.sendTextMessage(from, '❌ Erro ao mostrar opções. Tente novamente.');
  }
}

async function handleMultiEditSelection(from, uid, editIndex) {
  const pendingState = conversationStateService.getPendingMultiConfirmation(from);
  
  if (!pendingState) {
    await whatsappService.sendTextMessage(from, '⚠️ Sessão expirada. Envie novamente.');
    return;
  }

  const { transactions, detectedCategories } = pendingState;
  
  if (editIndex < 0 || editIndex >= transactions.length) {
    await whatsappService.sendTextMessage(from, '❌ Item inválido. Tente novamente.');
    return;
  }

  const transaction = transactions[editIndex];
  const detectedCategory = detectedCategories[editIndex];

  // Salva o estado de edição múltipla
  conversationStateService.setEditingMultiTransaction(from, uid, transactions, detectedCategories, editIndex);

  try {
    await whatsappInteractiveService.sendEditOptions(from, transaction, detectedCategory);
  } catch (error) {
    console.error('Erro ao enviar opções de edição:', error);
    await whatsappService.sendTextMessage(from, '✏️ O que deseja alterar?\n\n1️⃣ Categoria\n2️⃣ Valor\n3️⃣ Data\n\nResponda com o número ou nome.');
  }
}

async function handleConfirmEdit(from, uid) {
  const pendingState = conversationStateService.getPendingConfirmation(from);
  
  if (!pendingState) {
    await whatsappService.sendTextMessage(from, '⚠️ Não há transação pendente.');
    return;
  }

  conversationStateService.setWaitingEditChoice(from, uid, pendingState.transaction, pendingState.detectedCategory);

  try {
    await whatsappInteractiveService.sendEditOptions(from, pendingState.transaction, pendingState.detectedCategory);
  } catch (error) {
    console.error('Erro ao enviar opções de edição:', error);
    await whatsappService.sendTextMessage(from, '✏️ O que deseja alterar?\n\n1️⃣ Categoria\n2️⃣ Valor\n3️⃣ Data\n\nResponda com o número ou nome.');
  }
}

async function handleEditCategory(from, uid) {
  // Verifica se é edição múltipla primeiro
  const multiEditState = conversationStateService.getEditingMultiTransaction(from);
  if (multiEditState) {
    const { transactions, detectedCategories, editIndex } = multiEditState;
    const transaction = transactions[editIndex];
    
    const categories = await categoryService.getUserCategories(uid);
    
    // Mantém o estado de edição múltipla com campo específico
    conversationStateService.setState(from, {
      type: 'editing_multi_category',
      uid,
      transactions,
      detectedCategories,
      editIndex,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    try {
      await whatsappInteractiveService.sendCategorySelection(
        from,
        transaction.tipo,
        transaction.descricao,
        Math.abs(transaction.valor),
        categories
      );
    } catch (error) {
      console.error('Erro ao enviar categorias:', error);
      await whatsappService.sendTextMessage(from, '📁 Digite o nome da nova categoria:');
    }
    return;
  }

  const editState = conversationStateService.getWaitingEditChoice(from);
  
  if (!editState) {
    await whatsappService.sendTextMessage(from, '⚠️ Sessão expirada. Envie novamente.');
    return;
  }

  const categories = await categoryService.getUserCategories(uid);
  conversationStateService.setPendingTransaction(from, uid, editState.transaction);

  try {
    await whatsappInteractiveService.sendCategorySelection(
      from,
      editState.transaction.tipo,
      editState.transaction.descricao,
      Math.abs(editState.transaction.valor),
      categories
    );
  } catch (error) {
    console.error('Erro ao enviar categorias:', error);
    await whatsappService.sendTextMessage(from, '📁 Digite o nome da nova categoria:');
    conversationStateService.setWaitingNewCategory(from, uid, editState.transaction);
  }
}

async function handleEditValue(from, uid) {
  // Verifica se é edição múltipla primeiro
  const multiEditState = conversationStateService.getEditingMultiTransaction(from);
  if (multiEditState) {
    const { transactions, detectedCategories, editIndex } = multiEditState;
    const transaction = transactions[editIndex];
    
    conversationStateService.setState(from, {
      type: 'editing_multi_value',
      uid,
      transactions,
      detectedCategories,
      editIndex,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    await whatsappService.sendTextMessage(from, `💰 Valor atual: R$ ${Math.abs(transaction.valor).toFixed(2)}\n\nDigite o novo valor (ex: 99.90 ou 150):`);
    return;
  }

  const editState = conversationStateService.getWaitingEditChoice(from);
  
  if (!editState) {
    await whatsappService.sendTextMessage(from, '⚠️ Sessão expirada. Envie novamente.');
    return;
  }

  conversationStateService.setWaitingNewValue(from, uid, editState.transaction, editState.detectedCategory);
  await whatsappService.sendTextMessage(from, `💰 Valor atual: R$ ${Math.abs(editState.transaction.valor).toFixed(2)}\n\nDigite o novo valor (ex: 99.90 ou 150):`);
}

async function handleEditDate(from, uid) {
  // Verifica se é edição múltipla primeiro
  const multiEditState = conversationStateService.getEditingMultiTransaction(from);
  if (multiEditState) {
    const { transactions, detectedCategories, editIndex } = multiEditState;
    const transaction = transactions[editIndex];
    
    conversationStateService.setState(from, {
      type: 'editing_multi_date',
      uid,
      transactions,
      detectedCategories,
      editIndex,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    await whatsappService.sendTextMessage(from, `📅 Data atual: ${whatsappInteractiveService.formatDate(transaction.data)}\n\nDigite a nova data (ex: 05/12/2024 ou ontem, hoje):`);
    return;
  }

  const editState = conversationStateService.getWaitingEditChoice(from);
  
  if (!editState) {
    await whatsappService.sendTextMessage(from, '⚠️ Sessão expirada. Envie novamente.');
    return;
  }

  conversationStateService.setWaitingNewDate(from, uid, editState.transaction, editState.detectedCategory);
  await whatsappService.sendTextMessage(from, `📅 Data atual: ${whatsappInteractiveService.formatDate(editState.transaction.data)}\n\nDigite a nova data (ex: 05/12/2024 ou ontem, hoje):`);
}

async function handleVariableRecurringValueOnly(from, uid, selectedId) {
  const pendingState = conversationStateService.getState(from);
  
  if (!pendingState || pendingState.type !== 'waiting_variable_recurring_confirmation') {
    await whatsappService.sendTextMessage(from, '⚠️ Sessão expirada. Envie novamente.');
    return;
  }

  const { recurring, value } = pendingState;

  try {
    const result = await recurringTransactionService.updateVariableRecurringValue(
      uid,
      recurring.id,
      value
    );

    conversationStateService.clearState(from);

    const responseText = `📝 *Valor Informado*\n\n` +
      `📝 ${recurring.descricao}\n` +
      `💰 R$ ${value.toFixed(2)}\n` +
      `📁 ${recurring.categoria || 'Moradia'}\n\n` +
      `_O valor foi salvo. Quando pagar, me avise para registrar como despesa paga._`;

    await whatsappService.sendTextMessage(from, responseText);
  } catch (error) {
    console.error('Erro ao informar valor da recorrente:', error);
    conversationStateService.clearState(from);
    await whatsappService.sendTextMessage(from, '❌ Erro ao informar valor. Tente novamente.');
  }
}

async function handleVariableRecurringPaid(from, uid, selectedId) {
  const pendingState = conversationStateService.getState(from);
  
  if (!pendingState || pendingState.type !== 'waiting_variable_recurring_confirmation') {
    await whatsappService.sendTextMessage(from, '⚠️ Sessão expirada. Envie novamente.');
    return;
  }

  const { recurring, value } = pendingState;

  try {
    const result = await recurringTransactionService.markVariableRecurringAsPaid(
      uid,
      recurring.id,
      value
    );

    conversationStateService.clearState(from);

    const responseText = `✅ *Pagamento Registrado*\n\n` +
      `📝 ${recurring.descricao}\n` +
      `💰 R$ ${value.toFixed(2)}\n` +
      `📁 ${recurring.categoria || 'Moradia'}\n\n` +
      `_Despesa registrada como paga!_`;

    await whatsappService.sendTextMessage(from, responseText);

    try {
      const metasProgress = await insightsService.getMetasProgress(uid);
      if (metasProgress.rendaMensal > 0) {
        const percentualTotal = metasProgress.percentualTotal;
        const metaFixos = metasProgress.metas.fixos || 50;
        
        let statusText = `\n📊 *Status do Mês*\nGastos: ${percentualTotal.toFixed(1)}% da renda`;
        
        if (percentualTotal > metaFixos) {
          statusText += `\n⚠️ Meta de ${metaFixos}% ultrapassada!`;
        } else {
          const disponivel = metaFixos - percentualTotal;
          statusText += `\n💚 Dentro da meta (${disponivel.toFixed(1)}% disponível)`;
        }
        
        await whatsappService.sendTextMessage(from, statusText);
      }
    } catch (error) {
      console.log('Erro ao obter metas:', error.message);
    }
  } catch (error) {
    console.error('Erro ao registrar pagamento da recorrente:', error);
    conversationStateService.clearState(from);
    await whatsappService.sendTextMessage(from, '❌ Erro ao registrar pagamento. Tente novamente.');
  }
}

async function handleVariableRecurringNew(from, uid) {
  const pendingState = conversationStateService.getState(from);
  
  if (!pendingState || pendingState.type !== 'waiting_variable_recurring_confirmation') {
    await whatsappService.sendTextMessage(from, '⚠️ Sessão expirada. Envie novamente.');
    return;
  }

  const { value, rawText, registradoPor, recurring } = pendingState;
  
  conversationStateService.clearState(from);

  const transactionData = {
    tipo: 'despesa',
    descricao: recurring.descricao || 'Despesa',
    valor: -Math.abs(value),
    data: new Date().toISOString(),
    origem: 'whatsapp',
    transcricao: rawText,
    registradoPor
  };
  
  const detectedCategory = await categoryService.detectCategoryFromText(uid, recurring.descricao);
  
  if (detectedCategory) {
    conversationStateService.setPendingConfirmation(from, uid, transactionData, detectedCategory);
    
    try {
      await whatsappInteractiveService.sendTransactionConfirmation(from, transactionData, detectedCategory);
    } catch (error) {
      console.error('Erro ao enviar confirmação:', error);
      
      transactionData.categoria = detectedCategory.category.name;
      transactionData.categoriaId = detectedCategory.category.id;
      transactionData.status = 'concluído';
      
      await dataLayer.createTransaction(uid, transactionData);
      conversationStateService.clearState(from);
      
      await whatsappService.sendTextMessage(
        from, 
        `✅ *Despesa Registrada*\n\n💸 ${transactionData.descricao}\n💰 R$ ${Math.abs(transactionData.valor).toFixed(2)}\n📁 ${detectedCategory.category.name}`
      );
    }
  } else {
    const categories = await categoryService.getUserCategories(uid);
    
    conversationStateService.setPendingTransaction(from, uid, transactionData);
    
    try {
      await whatsappInteractiveService.sendCategorySelection(
        from,
        'despesa',
        transactionData.descricao,
        Math.abs(transactionData.valor),
        categories
      );
    } catch (error) {
      console.error('Erro ao enviar categorias:', error);
      
      transactionData.categoria = 'Outros';
      transactionData.status = 'concluído';
      
      await dataLayer.createTransaction(uid, transactionData);
      conversationStateService.clearState(from);
      
      await whatsappService.sendTextMessage(
        from, 
        `✅ *Despesa Registrada*\n\n💸 ${transactionData.descricao}\n💰 R$ ${Math.abs(transactionData.valor).toFixed(2)}\n📁 Outros`
      );
    }
  }
}

async function handleVariableRecurringCancel(from, uid) {
  conversationStateService.clearState(from);
  await whatsappService.sendTextMessage(from, '❌ Operação cancelada.\n\nEnvie uma nova mensagem quando quiser registrar.');
}

async function handleSubcategorySelection(from, uid, selectedId, selectedTitle) {
  const waitingState = conversationStateService.getWaitingSubcategorySelection(from);
  
  if (!waitingState) {
    await whatsappService.sendTextMessage(from, '⚠️ Sessão expirada. Envie novamente.');
    return;
  }

  if (selectedId === 'subcat_new') {
    conversationStateService.setWaitingNewCategory(from, uid, waitingState.transaction);
    await whatsappService.sendTextMessage(from, '📝 Digite o nome da nova subcategoria:');
    return;
  }

  const subcategoryId = selectedId.replace('subcat_', '');
  const subcategory = waitingState.category.subcategories?.find(s => s.id === subcategoryId);
  
  const detectedCategory = {
    category: waitingState.category,
    subcategory: subcategory || { id: subcategoryId, name: selectedTitle }
  };

  conversationStateService.setPendingConfirmation(from, uid, waitingState.transaction, detectedCategory);

  try {
    await whatsappInteractiveService.sendTransactionConfirmation(from, waitingState.transaction, detectedCategory);
  } catch (error) {
    console.error('Erro ao enviar confirmação:', error);
    await handleConfirmYes(from, uid);
  }
}

async function handleCategorySelection(from, uid, selectedId, selectedTitle) {
  // Verifica se é seleção de categoria durante edição múltipla
  const multiCategoryState = conversationStateService.getState(from);
  if (multiCategoryState?.type === 'editing_multi_category') {
    const { transactions, detectedCategories, editIndex } = multiCategoryState;
    
    if (selectedId === 'cat_new') {
      await whatsappService.sendTextMessage(from, '📝 Digite o nome da nova categoria:');
      return;
    }
    
    const categoryId = selectedId.replace('cat_', '');
    const categoryName = selectedTitle || categoryId.replace(/_/g, ' ');
    
    // Atualiza a categoria da transação editada
    detectedCategories[editIndex] = {
      category: { id: categoryId, name: categoryName, icon: '📦' },
      subcategory: null
    };
    
    // Volta para a confirmação múltipla
    conversationStateService.setPendingMultiConfirmation(from, uid, transactions, detectedCategories);
    
    try {
      await whatsappInteractiveService.sendMultiTransactionConfirmation(from, transactions, detectedCategories);
    } catch (error) {
      console.error('Erro ao enviar confirmação múltipla:', error);
      await whatsappService.sendTextMessage(from, `✅ Categoria atualizada para ${categoryName}. Confirme os lançamentos novamente.`);
    }
    return;
  }

  const pendingTx = conversationStateService.getPendingTransaction(from);
  
  if (!pendingTx) {
    await whatsappService.sendTextMessage(from, '⚠️ Não há transação pendente. Envie uma nova movimentação.');
    return;
  }

  if (selectedId === 'cat_new') {
    conversationStateService.setWaitingNewCategory(from, uid, pendingTx.transaction);
    await whatsappService.sendTextMessage(from, '📝 Digite o nome da nova categoria:');
    return;
  }

  const categoryId = selectedId.replace('cat_', '');
  const categoryName = selectedTitle || categoryId.replace(/_/g, ' ');
  
  const transaction = {
    ...pendingTx.transaction,
    categoria: categoryName,
    categoriaId: categoryId,
    status: 'concluído'
  };

  await dataLayer.createTransaction(uid, transaction);
  
  if (pendingTx.transaction.descricao) {
    try {
      await categoryService.learnFromCorrection(uid, pendingTx.transaction.descricao, categoryId, null);
      console.log(`🧠 Sistema aprendeu: "${pendingTx.transaction.descricao}" -> ${categoryId}`);
    } catch (error) {
      console.log('Erro ao salvar aprendizado:', error.message);
    }
  }
  conversationStateService.clearState(from);

  const isExpense = transaction.tipo === 'despesa';
  const emoji = isExpense ? '💸' : '💵';
  const typeLabel = isExpense ? 'Despesa Registrada' : 'Receita Registrada';

  let responseText = `✅ *${typeLabel}*\n\n${emoji} Descrição: ${transaction.descricao}\n💰 Valor: R$ ${Math.abs(transaction.valor).toFixed(2)}\n📁 Categoria: ${categoryName}`;
  
  if (transaction.registradoPor && transaction.registradoPor.tipo === 'dependente') {
    responseText += `\n👤 Registrado por: ${transaction.registradoPor.nome}`;
  }

  if (isExpense) {
    try {
      const metasProgress = await insightsService.getMetasProgress(uid);
      if (metasProgress.rendaMensal > 0) {
        const percentualTotal = metasProgress.percentualTotal;
        const metaFixos = metasProgress.metas.fixos || 50;
        
        responseText += `\n\n━━━━━━━━━━━━━━━━━━━━━`;
        responseText += `\n📊 *Status do Mês*`;
        responseText += `\nGastos: ${percentualTotal.toFixed(1)}% da renda`;
        
        if (percentualTotal > metaFixos) {
          responseText += `\n⚠️ Meta de ${metaFixos}% ultrapassada!`;
        } else {
          const disponivel = metaFixos - percentualTotal;
          responseText += `\n💚 Dentro da meta (${disponivel.toFixed(1)}% disponível)`;
        }
      }
    } catch (error) {
      console.log('Erro ao obter progresso das metas:', error.message);
    }
  }

  await whatsappService.sendTextMessage(from, responseText);
}

async function handleQueryCategorySelection(from, uid, selectedId, selectedTitle) {
  const queryState = conversationStateService.getWaitingQuery(from);
  
  if (!queryState) {
    await whatsappService.sendTextMessage(from, '⚠️ Consulta expirada. Faça uma nova pergunta.');
    return;
  }

  const categoryName = selectedTitle || selectedId.replace('query_', '').replace(/_/g, ' ');
  
  const query = {
    ...queryState.query,
    category: categoryName
  };

  const result = await queryParserService.executeQuery(uid, dataLayer, query);
  const response = queryParserService.formatQueryResponse(result, query);
  
  conversationStateService.clearState(from);
  await whatsappService.sendTextMessage(from, response);
}

async function handleNewCategoryInput(from, uid, categoryName, pendingState) {
  if (!categoryName || categoryName.trim().length < 2) {
    await whatsappService.sendTextMessage(from, '❌ Nome inválido. Digite um nome com pelo menos 2 caracteres:');
    return;
  }

  const cleanName = categoryName.trim();
  let categoryId = cleanName.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
  
  try {
    const result = await categoryService.createCategory(uid, { name: cleanName });
    if (result?.id) {
      categoryId = result.id;
    }
  } catch (error) {
    console.log('Categoria já existe ou erro ao criar:', error.message);
  }

  const transaction = {
    ...pendingState.transaction,
    categoria: cleanName,
    categoriaId: categoryId,
    status: 'concluído'
  };

  await dataLayer.createTransaction(uid, transaction);
  
  if (pendingState.transaction?.descricao) {
    try {
      await categoryService.learnFromCorrection(uid, pendingState.transaction.descricao, categoryId, null);
      console.log(`🧠 Sistema aprendeu: "${pendingState.transaction.descricao}" -> ${categoryId}`);
    } catch (error) {
      console.log('Erro ao salvar aprendizado:', error.message);
    }
  }
  
  conversationStateService.clearState(from);

  const isExpense = transaction.tipo === 'despesa';
  const emoji = isExpense ? '💸' : '💵';
  const typeLabel = isExpense ? 'Despesa Registrada' : 'Receita Registrada';

  const responseText = `✅ *${typeLabel}*\n\n${emoji} Descrição: ${transaction.descricao}\n💰 Valor: R$ ${Math.abs(transaction.valor).toFixed(2)}\n📁 Categoria: ${cleanName} (nova)\n\n_Categoria criada e transação registrada!_`;

  await whatsappService.sendTextMessage(from, responseText);
}

async function handleAudioMessage(from, uid, message, userInfo = {}) {
  const audioId = message.audio?.id;
  console.log(`🎙️ Áudio recebido - ID: ${audioId}`);
  
  try {
    await whatsappService.sendTextMessage(from, '⏳ Processando seu áudio...');
    
    const audioUrl = await whatsappService.getMediaUrl(audioId);
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    
    const transcriptionResult = await transcriptionService.transcribeFromUrl(
      audioUrl,
      { 'Authorization': `Bearer ${accessToken}` }
    );
    
    console.log(`📝 Transcrição: "${transcriptionResult.text}"`);
    
    await processTranscribedText(from, uid, transcriptionResult.text, userInfo);
    
  } catch (error) {
    console.error('❌ Erro ao processar áudio:', error);
    await whatsappService.sendTextMessage(from, '❌ Não consegui processar seu áudio. Tente novamente ou envie uma mensagem de texto.');
  }
}

async function handleTextMessage(from, uid, messageBody, userInfo = {}) {
  const userMessage = messageBody.toLowerCase().trim();
  
  if (userMessage.includes('oi') || userMessage.includes('olá') || userMessage.includes('ola') || userMessage === 'hi' || userMessage === 'hello') {
    const responseText = 'Olá! 👋 Bem-vindo ao Sistema Financeiro!\n\n🎙️ *Por áudio ou texto:*\n• "Gastei 50 reais com café"\n• "Recebi 3500 de salário"\n\n📊 *Consultas:*\n• "Quanto gastei esse mês?"\n• "Gastos com transporte mês passado"\n\n📝 *Comandos:*\n• *saldo* - Ver saldo atual\n• *ajuda* - Ver todos os comandos';
    await whatsappService.sendTextMessage(from, responseText);
    return;
  }
  
  if (userMessage.includes('ajuda') || userMessage.includes('help')) {
    const responseText = '📋 *Comandos Disponíveis*\n\n🎙️ *Registrar Movimentação:*\n• "Gastei 100 reais com almoço"\n• "Paguei 1500 de aluguel"\n• "Recebi 5000 de salário"\n• "Ganhei 200 de freelance"\n\n📊 *Consultas:*\n• "Quanto gastei esse mês?"\n• "Gastos com alimentação mês passado"\n• "Total de despesas esse ano"\n• "Quanto recebi em 3 meses?"\n\n💰 *Outros:*\n• *saldo* - Resumo financeiro\n• *lista* - Últimas transações\n\n💡 Envie áudio ou texto!';
    await whatsappService.sendTextMessage(from, responseText);
    return;
  }
  
  if (userMessage === 'saldo') {
    await sendBalanceReport(from, uid);
    return;
  }
  
  if (userMessage === 'lista' || userMessage === 'transações' || userMessage === 'transacoes') {
    await sendTransactionList(from, uid);
    return;
  }
  
  if (userMessage.includes('sobre')) {
    const responseText = 'ℹ️ *MarcaAI - Sistema Financeiro Inteligente*\n\n✅ Registre despesas e receitas por voz ou texto\n✅ Consulte gastos por categoria e período\n✅ Acompanhe seu saldo em tempo real\n✅ Organize suas finanças com categorias\n\n🌐 Acesse o app para mais recursos!';
    await whatsappService.sendTextMessage(from, responseText);
    return;
  }
  
  await processTranscribedText(from, uid, messageBody, userInfo);
}

async function processTranscribedText(from, uid, text, userInfo = {}) {
  const recurringParsed = recurringParserService.parseRecurringCommand(text);
  if (recurringParsed) {
    await handleRecurringCommand(from, uid, recurringParsed);
    return;
  }

  const queryResult = queryParserService.parseQuery(text);
  
  if (queryResult) {
    await handleQueryCommand(from, uid, queryResult);
    return;
  }
  
  // Usa parseMultipleTransactions para suportar múltiplos comandos em uma mensagem
  const commands = await transcriptionService.parseMultipleTransactions(text);
  
  // Se encontrou múltiplas transações válidas, processa todas com confirmação unificada
  if (commands.length > 1) {
    console.log(`🔄 Preparando ${commands.length} transações para confirmação unificada`);
    
    const registradoPor = userInfo.tipo === 'dependente' && userInfo.dependente
      ? { tipo: 'dependente', id: userInfo.dependente.id, nome: userInfo.dependente.nome || userInfo.nome }
      : { tipo: 'titular', nome: userInfo.nome || 'Titular' };
    
    const transactions = [];
    const detectedCategories = [];
    
    for (const command of commands) {
      if (command.type === 'expense' || command.type === 'income') {
        const isExpense = command.type === 'expense';
        const valorFinal = isExpense ? -Math.abs(command.amount) : Math.abs(command.amount);
        
        const transactionData = {
          tipo: isExpense ? 'despesa' : 'receita',
          descricao: command.description,
          valor: valorFinal,
          data: command.date || new Date().toISOString(),
          origem: 'whatsapp',
          transcricao: command.rawText || text,
          registradoPor
        };
        
        const detectedCategory = await categoryService.detectCategoryFromText(uid, command.description);
        
        transactions.push(transactionData);
        detectedCategories.push(detectedCategory || { category: { id: 'outros', name: 'Outros', icon: '📦' } });
      }
    }
    
    if (transactions.length > 1) {
      conversationStateService.setPendingMultiConfirmation(from, uid, transactions, detectedCategories);
      
      try {
        await whatsappInteractiveService.sendMultiTransactionConfirmation(from, transactions, detectedCategories);
      } catch (error) {
        console.error('❌ Erro ao enviar confirmação múltipla:', error);
        // Fallback: registra todas diretamente
        for (let i = 0; i < transactions.length; i++) {
          const tx = transactions[i];
          const cat = detectedCategories[i];
          tx.categoria = cat?.category?.name || 'Outros';
          tx.categoriaId = cat?.category?.id || 'outros';
          tx.subcategoria = cat?.subcategory?.name || null;
          tx.subcategoriaId = cat?.subcategory?.id || null;
          tx.status = 'concluído';
          await dataLayer.createTransaction(uid, tx);
        }
        conversationStateService.clearState(from);
        await whatsappService.sendTextMessage(from, `✅ ${transactions.length} transações registradas com sucesso!`);
      }
      return;
    } else if (transactions.length === 1) {
      // Apenas uma transação válida encontrada, usa fluxo normal
      const command = commands.find(c => c.type === 'expense' || c.type === 'income');
      if (command) {
        await handleTransactionCommand(from, uid, command, userInfo);
        return;
      }
    }
  }
  
  // Comportamento padrão para uma única transação
  const command = commands[0];
  
  if (command.type === 'expense' || command.type === 'income') {
    await handleTransactionCommand(from, uid, command, userInfo);
    return;
  }
  
  if (command.type === 'balance') {
    await sendBalanceReport(from, uid);
    return;
  }
  
  if (command.type === 'list') {
    await sendTransactionList(from, uid);
    return;
  }
  
  const responseText = `❌ Não entendi o comando.\n\n_"${text}"_\n\n💡 Exemplos:\n• "Gastei 100 reais com almoço"\n• "Recebi 5000 de salário"\n• "Quanto gastei esse mês?"\n• "Cadastrar conta fixa de internet 150 dia 10"`;
  await whatsappService.sendTextMessage(from, responseText);
}

async function handleRecurringCommand(from, uid, parsed) {
  console.log('🔄 Processando comando de recorrente:', parsed);

  if (parsed.missingFields.length === 0) {
    const result = await recurringParserService.processCompleteRecurring(uid, parsed);
    if (result.success) {
      await whatsappService.sendTextMessage(from, recurringParserService.formatConfirmationMessage(parsed));
    } else {
      await whatsappService.sendTextMessage(from, '❌ Erro ao cadastrar conta recorrente. Tente novamente.');
    }
    return;
  }

  const missingInfo = recurringParserService.formatMissingFieldsMessage(parsed);
  if (missingInfo) {
    conversationStateService.setPendingRecurring(from, uid, parsed, missingInfo.field);
    await whatsappService.sendTextMessage(from, missingInfo.message);
  }
}

async function handleQueryCommand(from, uid, query) {
  console.log(`📊 Processando consulta:`, query);
  
  if (!query.category) {
    const categories = await categoryService.getUserCategories(uid);
    
    conversationStateService.setWaitingQueryCategory(from, uid, query);
    
    try {
      await whatsappInteractiveService.sendQueryCategorySelection(
        from,
        query.rawText,
        query.period.label,
        categories
      );
    } catch (error) {
      console.error('❌ Erro ao enviar lista de categorias para consulta:', error);
      
      const result = await queryParserService.executeQuery(uid, dataLayer, query);
      const response = queryParserService.formatQueryResponse(result, query);
      conversationStateService.clearState(from);
      await whatsappService.sendTextMessage(from, response);
    }
    return;
  }
  
  const result = await queryParserService.executeQuery(uid, dataLayer, query);
  const response = queryParserService.formatQueryResponse(result, query);
  await whatsappService.sendTextMessage(from, response);
}

async function handleNewValueInput(from, uid, text, pendingState) {
  const cleanText = text.trim().replace(/[rR]\$?\s*/g, '').replace(',', '.');
  const newValue = parseFloat(cleanText);
  
  if (isNaN(newValue) || newValue <= 0) {
    await whatsappService.sendTextMessage(from, '❌ Valor inválido. Digite um número válido (ex: 99.90 ou 150):');
    return;
  }
  
  const { transaction, detectedCategory } = pendingState;
  const isExpense = transaction.tipo === 'despesa';
  
  const updatedTransaction = {
    ...transaction,
    valor: isExpense ? -Math.abs(newValue) : Math.abs(newValue)
  };
  
  conversationStateService.setPendingConfirmation(from, uid, updatedTransaction, detectedCategory);
  
  try {
    await whatsappInteractiveService.sendTransactionConfirmation(from, updatedTransaction, detectedCategory);
  } catch (error) {
    console.error('Erro ao enviar confirmação:', error);
    await whatsappService.sendTextMessage(from, `✅ Valor atualizado para R$ ${newValue.toFixed(2)}. Confirmar transação? (Digite sim ou não)`);
  }
}

async function handleNewDateInput(from, uid, text, pendingState) {
  const lowerText = text.toLowerCase().trim();
  let newDate = new Date();
  
  if (lowerText === 'hoje') {
    newDate = new Date();
  } else if (lowerText === 'ontem') {
    newDate = new Date();
    newDate.setDate(newDate.getDate() - 1);
  } else if (lowerText.includes('anteontem') || lowerText.includes('antes de ontem')) {
    newDate = new Date();
    newDate.setDate(newDate.getDate() - 2);
  } else {
    const dateMatch = text.match(/(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?/);
    if (dateMatch) {
      const day = parseInt(dateMatch[1]);
      const month = parseInt(dateMatch[2]) - 1;
      const year = dateMatch[3] ? (dateMatch[3].length === 2 ? 2000 + parseInt(dateMatch[3]) : parseInt(dateMatch[3])) : new Date().getFullYear();
      newDate = new Date(year, month, day);
      
      if (isNaN(newDate.getTime())) {
        await whatsappService.sendTextMessage(from, '❌ Data inválida. Use o formato DD/MM/AAAA ou digite "hoje", "ontem":');
        return;
      }
    } else {
      await whatsappService.sendTextMessage(from, '❌ Não entendi a data. Use o formato DD/MM/AAAA ou digite "hoje", "ontem":');
      return;
    }
  }
  
  const { transaction, detectedCategory } = pendingState;
  
  const updatedTransaction = {
    ...transaction,
    data: newDate.toISOString()
  };
  
  conversationStateService.setPendingConfirmation(from, uid, updatedTransaction, detectedCategory);
  
  try {
    await whatsappInteractiveService.sendTransactionConfirmation(from, updatedTransaction, detectedCategory);
  } catch (error) {
    console.error('Erro ao enviar confirmação:', error);
    await whatsappService.sendTextMessage(from, `✅ Data atualizada para ${whatsappInteractiveService.formatDate(newDate.toISOString())}. Confirmar transação? (Digite sim ou não)`);
  }
}

async function handleMultiValueInput(from, uid, text, pendingState) {
  const cleanText = text.trim().replace(/[rR]\$?\s*/g, '').replace(',', '.');
  const newValue = parseFloat(cleanText);
  
  if (isNaN(newValue) || newValue <= 0) {
    await whatsappService.sendTextMessage(from, '❌ Valor inválido. Digite um número válido (ex: 99.90 ou 150):');
    return;
  }
  
  const { transactions, detectedCategories, editIndex } = pendingState;
  const transaction = transactions[editIndex];
  const isExpense = transaction.tipo === 'despesa';
  
  // Atualiza o valor da transação editada
  transactions[editIndex] = {
    ...transaction,
    valor: isExpense ? -Math.abs(newValue) : Math.abs(newValue)
  };
  
  // Volta para a confirmação múltipla
  conversationStateService.setPendingMultiConfirmation(from, uid, transactions, detectedCategories);
  
  try {
    await whatsappInteractiveService.sendMultiTransactionConfirmation(from, transactions, detectedCategories);
  } catch (error) {
    console.error('Erro ao enviar confirmação múltipla:', error);
    await whatsappService.sendTextMessage(from, `✅ Valor atualizado para R$ ${newValue.toFixed(2)}. Confirme os lançamentos novamente.`);
  }
}

async function handleMultiDateInput(from, uid, text, pendingState) {
  const lowerText = text.toLowerCase().trim();
  let newDate = new Date();
  
  if (lowerText === 'hoje') {
    newDate = new Date();
  } else if (lowerText === 'ontem') {
    newDate = new Date();
    newDate.setDate(newDate.getDate() - 1);
  } else if (lowerText.includes('anteontem') || lowerText.includes('antes de ontem')) {
    newDate = new Date();
    newDate.setDate(newDate.getDate() - 2);
  } else {
    const dateMatch = text.match(/(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?/);
    if (dateMatch) {
      const day = parseInt(dateMatch[1]);
      const month = parseInt(dateMatch[2]) - 1;
      const year = dateMatch[3] ? (dateMatch[3].length === 2 ? 2000 + parseInt(dateMatch[3]) : parseInt(dateMatch[3])) : new Date().getFullYear();
      newDate = new Date(year, month, day);
      
      if (isNaN(newDate.getTime())) {
        await whatsappService.sendTextMessage(from, '❌ Data inválida. Use o formato DD/MM/AAAA ou digite "hoje", "ontem":');
        return;
      }
    } else {
      await whatsappService.sendTextMessage(from, '❌ Não entendi a data. Use o formato DD/MM/AAAA ou digite "hoje", "ontem":');
      return;
    }
  }
  
  const { transactions, detectedCategories, editIndex } = pendingState;
  
  // Atualiza a data da transação editada
  transactions[editIndex] = {
    ...transactions[editIndex],
    data: newDate.toISOString()
  };
  
  // Volta para a confirmação múltipla
  conversationStateService.setPendingMultiConfirmation(from, uid, transactions, detectedCategories);
  
  try {
    await whatsappInteractiveService.sendMultiTransactionConfirmation(from, transactions, detectedCategories);
  } catch (error) {
    console.error('Erro ao enviar confirmação múltipla:', error);
    await whatsappService.sendTextMessage(from, `✅ Data atualizada. Confirme os lançamentos novamente.`);
  }
}

async function handleTransactionCommand(from, uid, command, userInfo = {}) {
  const isExpense = command.type === 'expense';
  
  const valorFinal = isExpense ? -Math.abs(command.amount) : Math.abs(command.amount);
  
  const registradoPor = userInfo.tipo === 'dependente' && userInfo.dependente
    ? { tipo: 'dependente', id: userInfo.dependente.id, nome: userInfo.dependente.nome || userInfo.nome }
    : { tipo: 'titular', nome: userInfo.nome || 'Titular' };
  
  if (isExpense && command.amount > 0) {
    try {
      const variableRecurring = await recurringTransactionService.findVariableRecurringByDescription(
        uid, 
        command.description, 
        command.category
      );
      
      if (variableRecurring && variableRecurring.length > 0) {
        console.log(`🔄 Encontrada(s) ${variableRecurring.length} recorrente(s) variável(is) para: "${command.description}"`);
        
        const recurring = variableRecurring[0];
        
        conversationStateService.setState(from, {
          type: 'waiting_variable_recurring_confirmation',
          uid,
          recurring,
          value: command.amount,
          rawText: command.rawText,
          registradoPor,
          createdAt: new Date().toISOString()
        });
        
        try {
          await whatsappInteractiveService.sendVariableRecurringConfirmation(
            from,
            recurring,
            command.amount
          );
          return;
        } catch (error) {
          console.error('❌ Erro ao enviar confirmação de recorrente variável:', error);
          try {
            const result = await recurringTransactionService.updateVariableRecurringValue(
              uid,
              recurring.id,
              command.amount
            );
            
            conversationStateService.clearState(from);
            await whatsappService.sendTextMessage(
              from,
              `📝 *Valor Informado*\n\n📝 ${recurring.descricao}\n💰 R$ ${command.amount.toFixed(2)}\n📁 ${recurring.categoria || 'Moradia'}\n\n_Valor salvo. Quando pagar, me avise para registrar._`
            );
            return;
          } catch (regError) {
            console.error('❌ Erro ao informar valor da recorrente:', regError);
            conversationStateService.clearState(from);
          }
        }
      }
    } catch (error) {
      console.error('❌ Erro ao buscar recorrentes variáveis:', error);
    }
  }
  
  const transactionData = {
    tipo: isExpense ? 'despesa' : 'receita',
    descricao: command.description,
    valor: valorFinal,
    data: new Date().toISOString(),
    origem: 'whatsapp',
    transcricao: command.rawText,
    registradoPor
  };
  
  const detectedCategory = await categoryService.detectCategoryFromText(uid, command.description);
  
  const isLowConfidence = categoryService.isLowConfidenceMatch(detectedCategory);
  
  if (detectedCategory && !isLowConfidence) {
    console.log(`✅ Categoria detectada com confiança ${detectedCategory.confidence}%: ${detectedCategory.category.name} > ${detectedCategory.subcategory?.name || 'N/A'}`);
    
    conversationStateService.setPendingConfirmation(from, uid, transactionData, detectedCategory);
    
    try {
      await whatsappInteractiveService.sendTransactionConfirmation(from, transactionData, detectedCategory);
    } catch (error) {
      console.error('❌ Erro ao enviar confirmação:', error);
      
      transactionData.categoria = detectedCategory.category.name;
      transactionData.categoriaId = detectedCategory.category.id;
      transactionData.subcategoria = detectedCategory.subcategory?.name || null;
      transactionData.subcategoriaId = detectedCategory.subcategory?.id || null;
      transactionData.status = 'concluído';
      
      await dataLayer.createTransaction(uid, transactionData);
      conversationStateService.clearState(from);
      
      const emoji = isExpense ? '💸' : '💵';
      const typeLabel = isExpense ? 'Despesa Registrada' : 'Receita Registrada';
      const categoryDisplay = detectedCategory.subcategory 
        ? `${detectedCategory.subcategory.name} (${detectedCategory.category.name})`
        : detectedCategory.category.name;
      const responseText = `✅ *${typeLabel}*\n\n${emoji} ${transactionData.descricao}\n💰 R$ ${Math.abs(transactionData.valor).toFixed(2)}\n📁 ${categoryDisplay}`;
      
      await whatsappService.sendTextMessage(from, responseText);
    }
  } else {
    if (detectedCategory && isLowConfidence) {
      console.log(`⚠️ Categoria detectada com baixa confiança (${detectedCategory.confidence}%): "${command.description}"`);
    } else {
      console.log(`⚠️ Categoria não detectada para: "${command.description}"`);
    }
    
    const categories = await categoryService.getUserCategories(uid);
    
    conversationStateService.setPendingTransaction(from, uid, transactionData);
    
    try {
      await whatsappInteractiveService.sendCategorySelection(
        from,
        transactionData.tipo,
        transactionData.descricao,
        Math.abs(transactionData.valor),
        categories
      );
    } catch (error) {
      console.error('❌ Erro ao enviar seleção de categoria:', error);
      
      transactionData.categoria = 'Outros';
      transactionData.status = 'concluído';
      
      await dataLayer.createTransaction(uid, transactionData);
      conversationStateService.clearState(from);
      
      const emoji = isExpense ? '💸' : '💵';
      const typeLabel = isExpense ? 'Despesa Registrada' : 'Receita Registrada';
      const responseText = `✅ *${typeLabel}*\n\n${emoji} ${transactionData.descricao}\n💰 R$ ${Math.abs(transactionData.valor).toFixed(2)}\n📁 Outros`;
      
      await whatsappService.sendTextMessage(from, responseText);
    }
  }
}

async function sendBalanceReport(from, uid) {
  console.log(`📊 Buscando transações para UID: ${uid}`);
  
  const transactions = await dataLayer.getTransactions(uid);
  
  console.log(`📊 Total de transações encontradas: ${transactions.length}`);
  if (transactions.length > 0) {
    console.log(`📊 Amostra de transação:`, JSON.stringify(transactions[0]));
  }
  
  // Suporta ambos os formatos: "receita/despesa" e "entrada/saida"
  const income = transactions
    .filter(t => t.tipo === 'receita' || t.tipo === 'entrada')
    .reduce((sum, t) => sum + Math.abs(parseFloat(t.valor) || 0), 0);
  
  const expenses = transactions
    .filter(t => t.tipo === 'despesa' || t.tipo === 'saida')
    .reduce((sum, t) => sum + Math.abs(parseFloat(t.valor) || 0), 0);
  
  const balance = income - expenses;
  
  console.log(`📊 Receitas: ${income}, Despesas: ${expenses}, Saldo: ${balance}`);
  
  const responseText = `💰 *Seu Saldo*\n\n✅ Receitas: R$ ${income.toFixed(2)}\n❌ Despesas: R$ ${expenses.toFixed(2)}\n\n📊 *Saldo: R$ ${balance.toFixed(2)}* ${balance >= 0 ? '✅' : '⚠️'}\n\n_Atualizado em tempo real_`;
  await whatsappService.sendTextMessage(from, responseText);
}

async function sendTransactionList(from, uid) {
  const transactions = await dataLayer.getTransactions(uid);
  const recent = transactions.slice(0, 10);
  
  if (recent.length === 0) {
    await whatsappService.sendTextMessage(from, '📋 *Nenhuma transação registrada*\n\nComece enviando:\n• "Gastei 50 reais"\n• "Recebi 1000 de salário"');
    return;
  }
  
  let listText = '📋 *Últimas Transações*\n\n';
  recent.forEach(t => {
    // Suporta ambos os formatos: "receita/despesa" e "entrada/saida"
    const isIncome = t.tipo === 'receita' || t.tipo === 'entrada';
    const icon = isIncome ? '✅' : '❌';
    const date = new Date(t.data).toLocaleDateString('pt-BR');
    const valor = Math.abs(parseFloat(t.valor) || 0);
    const descricao = t.descricao || t.texto || 'Sem descrição';
    listText += `${icon} ${descricao}\n   R$ ${valor.toFixed(2)} | ${t.categoria || 'Geral'} | ${date}\n\n`;
  });
  
  await whatsappService.sendTextMessage(from, listText);
}

const handleTwilioWebhook = async (req, res) => {
  try {
    const { Body, From, To } = req.body;
    
    console.log('📱 Mensagem recebida via WhatsApp:');
    console.log(`   De: ${From}`);
    console.log(`   Para: ${To}`);
    console.log(`   Mensagem: ${Body}`);

    const twiml = new MessagingResponse();
    const userMessage = Body?.toLowerCase().trim() || '';

    if (userMessage.includes('oi') || userMessage.includes('olá') || userMessage.includes('ola')) {
      twiml.message('Olá! 👋 Bem-vindo ao Sistema Financeiro Automático!\n\nComandos disponíveis:\n• *saldo* - Ver saldo atual\n• *ajuda* - Ver todos os comandos\n• *sobre* - Sobre o sistema');
    } else if (userMessage.includes('saldo')) {
      twiml.message('💰 *Seu Saldo*\n\nReceitas: R$ 5.420,00\nDespesas: R$ 3.180,00\nSaldo: R$ 2.240,00 ✅\n\n_Dados atualizados em tempo real_');
    } else if (userMessage.includes('ajuda') || userMessage.includes('help')) {
      twiml.message('📋 *Comandos Disponíveis*\n\n• *oi/olá* - Saudação inicial\n• *saldo* - Ver resumo financeiro\n• *ajuda* - Esta mensagem\n• *sobre* - Informações do sistema\n\nEm breve: registrar despesas, ver extrato e muito mais!');
    } else if (userMessage.includes('sobre')) {
      twiml.message('ℹ️ *Sistema Financeiro Automático*\n\nControle completo das suas finanças:\n✅ Gestão de transações\n✅ Múltiplas contas\n✅ Relatórios detalhados\n✅ Notificações WhatsApp\n\nAcesse o app para mais recursos!');
    } else {
      twiml.message(`Recebi sua mensagem: "${Body}"\n\nDigite *ajuda* para ver os comandos disponíveis! 😊`);
    }

    const xmlResponse = twiml.toString();
    console.log('✅ Enviando resposta TwiML:');
    console.log(xmlResponse);
    
    res.type('text/xml');
    res.send(xmlResponse);
    
    console.log('✅ Resposta enviada com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao processar webhook Twilio:', error);
    const twiml = new MessagingResponse();
    twiml.message('Desculpe, ocorreu um erro ao processar sua mensagem. Tente novamente mais tarde.');
    res.type('text/xml');
    res.send(twiml.toString());
  }
};

const sendReceipt = async (req, res) => {
  try {
    const { uid } = req.user;
    const { descricao, filtro } = req.body;

    const result = await whatsappService.prepareReceiptForWhatsApp(uid, { descricao, filtro });

    res.status(200).json({
      success: true,
      message: 'Estrutura preparada para envio via WhatsApp',
      data: result,
      nota: 'Integração com WhatsApp ainda não implementada'
    });
  } catch (error) {
    console.error('Erro ao preparar envio:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao preparar envio'
    });
  }
};

const sendTestMessage = async (req, res) => {
  try {
    const { to, message, type = 'template' } = req.body;

    if (!to) {
      return res.status(400).json({
        success: false,
        message: 'Número de telefone é obrigatório'
      });
    }

    let result;
    if (type === 'text' && message) {
      result = await whatsappService.sendTextMessage(to, message);
    } else {
      result = await whatsappService.sendTemplateMessage(to);
    }

    res.status(200).json({
      success: true,
      message: 'Mensagem enviada com sucesso!',
      data: result
    });
  } catch (error) {
    console.error('Erro ao enviar mensagem de teste:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao enviar mensagem de teste'
    });
  }
};

const sendTwilioTestMessage = async (req, res) => {
  try {
    const { to, message } = req.body;

    if (!to) {
      return res.status(400).json({
        success: false,
        message: 'Número de telefone é obrigatório'
      });
    }

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Mensagem é obrigatória'
      });
    }

    const result = await twilioWhatsappService.sendWhatsAppMessage(to, message);

    res.status(200).json({
      success: true,
      message: 'Mensagem Twilio enviada com sucesso!',
      data: result
    });
  } catch (error) {
    console.error('Erro ao enviar mensagem Twilio:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao enviar mensagem via Twilio'
    });
  }
};

module.exports = {
  sendReceipt,
  sendTestMessage,
  sendTwilioTestMessage,
  handleTwilioWebhook,
  handleMetaWebhook
};
