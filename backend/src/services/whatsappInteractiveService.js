const axios = require('axios');

const WHATSAPP_API_URL = 'https://graph.facebook.com/v22.0';

const getCredentials = () => {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  
  if (!accessToken || !phoneNumberId) {
    throw new Error('Credenciais do WhatsApp não configuradas');
  }
  
  return { accessToken, phoneNumberId };
};

const sendInteractiveButtons = async (to, bodyText, buttons) => {
  try {
    const { accessToken, phoneNumberId } = getCredentials();
    const url = `${WHATSAPP_API_URL}/${phoneNumberId}/messages`;

    const buttonRows = buttons.slice(0, 3).map((btn, index) => ({
      type: 'reply',
      reply: {
        id: btn.id || `btn_${index}`,
        title: btn.title.substring(0, 20)
      }
    }));

    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: to,
      type: 'interactive',
      interactive: {
        type: 'button',
        body: {
          text: bodyText.substring(0, 1024)
        },
        action: {
          buttons: buttonRows
        }
      }
    };

    console.log(`📤 Enviando botões interativos para ${to}...`);

    const response = await axios.post(url, payload, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Botões enviados com sucesso');
    return {
      success: true,
      messageId: response.data.messages?.[0]?.id,
      data: response.data
    };
  } catch (error) {
    console.error('❌ Erro ao enviar botões:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error?.message || 'Erro ao enviar botões');
  }
};

const sendInteractiveList = async (to, headerText, bodyText, buttonText, sections) => {
  try {
    const { accessToken, phoneNumberId } = getCredentials();
    const url = `${WHATSAPP_API_URL}/${phoneNumberId}/messages`;

    const formattedSections = sections.map(section => ({
      title: section.title?.substring(0, 24) || 'Opções',
      rows: section.rows.slice(0, 10).map(row => ({
        id: row.id,
        title: row.title.substring(0, 24),
        description: row.description?.substring(0, 72) || ''
      }))
    }));

    const payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: to,
      type: 'interactive',
      interactive: {
        type: 'list',
        header: {
          type: 'text',
          text: headerText.substring(0, 60)
        },
        body: {
          text: bodyText.substring(0, 1024)
        },
        action: {
          button: buttonText.substring(0, 20),
          sections: formattedSections
        }
      }
    };

    console.log(`📤 Enviando lista interativa para ${to}...`);

    const response = await axios.post(url, payload, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('✅ Lista enviada com sucesso');
    return {
      success: true,
      messageId: response.data.messages?.[0]?.id,
      data: response.data
    };
  } catch (error) {
    console.error('❌ Erro ao enviar lista:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error?.message || 'Erro ao enviar lista');
  }
};

const generateCategoryId = (category) => {
  const baseId = category.id || category.name || 'unknown';
  return baseId.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 20);
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

const getCurrentMonthName = () => {
  const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 
                  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  return months[new Date().getMonth()];
};

const sendTransactionConfirmation = async (to, transaction, detectedCategory) => {
  const isExpense = transaction.tipo === 'despesa';
  const emoji = isExpense ? '💸' : '💵';
  const typeLabel = isExpense ? 'Despesa' : 'Receita';
  const amount = Math.abs(transaction.valor);
  const date = formatDate(transaction.data);
  const month = getCurrentMonthName();
  
  let categoryDisplay = '';
  if (detectedCategory) {
    if (detectedCategory.subcategory) {
      categoryDisplay = `${detectedCategory.subcategory.icon || ''} ${detectedCategory.subcategory.name} (${detectedCategory.category.name})`;
    } else {
      categoryDisplay = `${detectedCategory.category.icon || ''} ${detectedCategory.category.name}`;
    }
  }

  const bodyText = `✅ *${typeLabel} Identificada*\n\n` +
    `${emoji} *Descrição:* ${transaction.descricao}\n` +
    `💰 *Valor:* R$ ${amount.toFixed(2)}\n` +
    `📁 *Categoria:* ${categoryDisplay}\n` +
    `📅 *Data:* ${date}\n` +
    `🗓️ *Mês:* ${month}\n\n` +
    `Deseja confirmar este registro?`;

  const buttons = [
    { id: 'confirm_yes', title: '✅ Sim' },
    { id: 'confirm_no', title: '❌ Não' },
    { id: 'confirm_edit', title: '✏️ Editar' }
  ];

  return await sendInteractiveButtons(to, bodyText, buttons);
};

const sendEditOptions = async (to, transaction, detectedCategory) => {
  const amount = Math.abs(transaction.valor);
  const date = formatDate(transaction.data);
  
  let categoryDisplay = '';
  if (detectedCategory?.subcategory) {
    categoryDisplay = `${detectedCategory.subcategory.name} (${detectedCategory.category.name})`;
  } else if (detectedCategory?.category) {
    categoryDisplay = detectedCategory.category.name;
  } else {
    categoryDisplay = transaction.categoria || 'Não definida';
  }

  const bodyText = `✏️ *O que deseja alterar?*\n\n` +
    `📁 Categoria: ${categoryDisplay}\n` +
    `💰 Valor: R$ ${amount.toFixed(2)}\n` +
    `📅 Data: ${date}`;

  const buttons = [
    { id: 'edit_category', title: '📁 Categoria' },
    { id: 'edit_value', title: '💰 Valor' },
    { id: 'edit_date', title: '📅 Data' }
  ];

  return await sendInteractiveButtons(to, bodyText, buttons);
};

const sendCategorySelection = async (to, transactionType, description, amount, categories) => {
  const isExpense = transactionType === 'despesa';
  const emoji = isExpense ? '💸' : '💵';
  const typeLabel = isExpense ? 'Despesa Identificada' : 'Receita Identificada';

  const bodyText = `✅ ${typeLabel}\n\n${emoji} Descrição: ${description}\n💰 Valor: R$ ${amount.toFixed(2)}\n\nEm qual categoria você quer registrar?`;

  const categoryRows = categories.slice(0, 9).map(cat => ({
    id: `cat_${generateCategoryId(cat)}`,
    title: (cat.name || 'Categoria').substring(0, 24),
    description: cat.icon ? `${cat.icon} ${cat.name || ''}`.substring(0, 72) : (cat.name || '').substring(0, 72)
  }));

  categoryRows.push({
    id: 'cat_new',
    title: 'Nova Categoria',
    description: '➕ Adicionar nova categoria'
  });

  const sections = [{
    title: 'Categorias',
    rows: categoryRows
  }];

  return await sendInteractiveList(
    to,
    typeLabel,
    bodyText,
    'Ver Categorias',
    sections
  );
};

const sendSubcategorySelection = async (to, category, transaction) => {
  const subcategories = category.subcategories || [];
  const amount = Math.abs(transaction.valor);
  
  const bodyText = `📁 *Categoria:* ${category.icon} ${category.name}\n\n` +
    `💰 Valor: R$ ${amount.toFixed(2)}\n\n` +
    `Selecione a subcategoria:`;

  const rows = subcategories.slice(0, 9).map(sub => ({
    id: `subcat_${sub.id}`,
    title: (sub.name || 'Subcategoria').substring(0, 24),
    description: sub.icon ? `${sub.icon} ${sub.name}`.substring(0, 72) : ''
  }));

  rows.push({
    id: 'subcat_new',
    title: 'Nova Subcategoria',
    description: '➕ Criar nova subcategoria'
  });

  const sections = [{
    title: `${category.name}`,
    rows: rows
  }];

  return await sendInteractiveList(
    to,
    'Subcategoria',
    bodyText,
    'Ver Opções',
    sections
  );
};

const sendCategoryWithSubcategoriesSelection = async (to, transaction, categories) => {
  const isExpense = transaction.tipo === 'despesa';
  const emoji = isExpense ? '💸' : '💵';
  const amount = Math.abs(transaction.valor);
  
  const bodyText = `${emoji} *${transaction.descricao}*\n` +
    `💰 R$ ${amount.toFixed(2)}\n\n` +
    `Selecione a categoria:`;

  const sections = categories.slice(0, 5).map(cat => {
    const rows = [];
    
    rows.push({
      id: `cat_${cat.id}_general`,
      title: `${cat.icon} ${cat.name}`.substring(0, 24),
      description: 'Categoria geral'
    });
    
    if (cat.subcategories && cat.subcategories.length > 0) {
      cat.subcategories.slice(0, 8).forEach(sub => {
        rows.push({
          id: `cat_${cat.id}_sub_${sub.id}`,
          title: `  ${sub.icon || '•'} ${sub.name}`.substring(0, 24),
          description: `Subcategoria de ${cat.name}`.substring(0, 72)
        });
      });
    }
    
    return {
      title: cat.name.substring(0, 24),
      rows: rows.slice(0, 10)
    };
  });

  return await sendInteractiveList(
    to,
    'Categorias',
    bodyText,
    'Ver Categorias',
    sections
  );
};

const sendQueryCategorySelection = async (to, queryText, period, categories) => {
  const bodyText = `📊 Consulta: "${queryText}"\n📅 Período: ${period}\n\nDe qual categoria você quer ver os gastos?`;

  const categoryRows = categories.slice(0, 10).map(cat => ({
    id: `query_${generateCategoryId(cat)}`,
    title: (cat.name || 'Categoria').substring(0, 24),
    description: cat.icon ? `${cat.icon} ${cat.name || ''}`.substring(0, 72) : (cat.name || '').substring(0, 72)
  }));

  const sections = [{
    title: 'Categorias',
    rows: categoryRows
  }];

  return await sendInteractiveList(
    to,
    'Consulta de Gastos',
    bodyText,
    'Ver Categorias',
    sections
  );
};

const sendVariableRecurringConfirmation = async (to, recurring, value) => {
  const diaVencimento = recurring.diaDoMes || '?';
  const categoria = recurring.categoria || 'Moradia';
  
  const bodyText = `🔄 *Conta Recorrente Encontrada*\n\n` +
    `📝 ${recurring.descricao}\n` +
    `💰 Valor informado: R$ ${value.toFixed(2)}\n` +
    `📅 Vencimento: Dia ${diaVencimento}\n` +
    `📁 Categoria: ${categoria}\n\n` +
    `O que deseja fazer?`;

  const buttons = [
    { id: `var_rec_value_${recurring.id}`, title: '📝 Só informar valor' },
    { id: `var_rec_paid_${recurring.id}`, title: '✅ Já paguei' },
    { id: 'var_rec_cancel', title: '❌ Cancelar' }
  ];

  return await sendInteractiveButtons(to, bodyText, buttons);
};

const sendMultiTransactionConfirmation = async (to, transactions, detectedCategories) => {
  const month = getCurrentMonthName();
  let bodyText = `📋 *${transactions.length} Lançamentos Identificados*\n\n`;
  
  let totalDespesas = 0;
  let totalReceitas = 0;
  
  transactions.forEach((transaction, index) => {
    const isExpense = transaction.tipo === 'despesa';
    const emoji = isExpense ? '💸' : '💵';
    const amount = Math.abs(transaction.valor);
    const date = formatDate(transaction.data);
    
    if (isExpense) {
      totalDespesas += amount;
    } else {
      totalReceitas += amount;
    }
    
    const detectedCategory = detectedCategories[index];
    let categoryDisplay = 'Outros';
    if (detectedCategory) {
      if (detectedCategory.subcategory) {
        categoryDisplay = `${detectedCategory.subcategory.icon || ''} ${detectedCategory.subcategory.name}`;
      } else {
        categoryDisplay = `${detectedCategory.category.icon || ''} ${detectedCategory.category.name}`;
      }
    }
    
    bodyText += `${index + 1}. ${emoji} ${transaction.descricao}\n`;
    bodyText += `   💰 R$ ${amount.toFixed(2)} | ${categoryDisplay}\n`;
    bodyText += `   📅 ${date}\n\n`;
  });
  
  bodyText += `━━━━━━━━━━━━━━━━━━━━━\n`;
  if (totalDespesas > 0) {
    bodyText += `💸 Total Despesas: R$ ${totalDespesas.toFixed(2)}\n`;
  }
  if (totalReceitas > 0) {
    bodyText += `💵 Total Receitas: R$ ${totalReceitas.toFixed(2)}\n`;
  }
  bodyText += `🗓️ Mês: ${month}\n\n`;
  bodyText += `Confirmar todos os registros?`;

  const buttons = [
    { id: 'multi_confirm_yes', title: '✅ Confirmar Todos' },
    { id: 'multi_confirm_no', title: '❌ Cancelar Todos' },
    { id: 'multi_confirm_edit', title: '✏️ Editar Item' }
  ];

  return await sendInteractiveButtons(to, bodyText, buttons);
};

const sendMultiEditSelection = async (to, transactions, detectedCategories) => {
  const bodyText = `✏️ *Qual lançamento deseja editar?*\n\nSelecione o item para modificar:`;

  const rows = transactions.slice(0, 10).map((transaction, index) => {
    const isExpense = transaction.tipo === 'despesa';
    const emoji = isExpense ? '💸' : '💵';
    const amount = Math.abs(transaction.valor);
    
    return {
      id: `multi_edit_${index}`,
      title: `${index + 1}. ${transaction.descricao}`.substring(0, 24),
      description: `${emoji} R$ ${amount.toFixed(2)}`.substring(0, 72)
    };
  });

  const sections = [{
    title: 'Lançamentos',
    rows: rows
  }];

  return await sendInteractiveList(
    to,
    'Editar Lançamento',
    bodyText,
    'Ver Lançamentos',
    sections
  );
};

module.exports = {
  sendInteractiveButtons,
  sendInteractiveList,
  sendCategorySelection,
  sendSubcategorySelection,
  sendCategoryWithSubcategoriesSelection,
  sendQueryCategorySelection,
  sendTransactionConfirmation,
  sendMultiTransactionConfirmation,
  sendMultiEditSelection,
  sendVariableRecurringConfirmation,
  sendEditOptions,
  formatDate,
  getCurrentMonthName
};
