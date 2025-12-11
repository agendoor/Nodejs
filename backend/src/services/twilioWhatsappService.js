const twilio = require('twilio');

const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_WHATSAPP_NUMBER = 'whatsapp:+14155238886';

const sendWhatsAppMessage = async (to, message) => {
  try {
    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN) {
      throw new Error('Credenciais do Twilio não configuradas. Configure TWILIO_ACCOUNT_SID e TWILIO_AUTH_TOKEN');
    }

    const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);

    const formattedTo = to.startsWith('whatsapp:') ? to : `whatsapp:+${to.replace(/\D/g, '')}`;

    const twilioMessage = await client.messages.create({
      from: TWILIO_WHATSAPP_NUMBER,
      to: formattedTo,
      body: message
    });

    return {
      success: true,
      messageId: twilioMessage.sid,
      status: twilioMessage.status,
      to: twilioMessage.to,
      from: twilioMessage.from,
      data: {
        sid: twilioMessage.sid,
        status: twilioMessage.status,
        dateCreated: twilioMessage.dateCreated,
        dateSent: twilioMessage.dateSent,
        price: twilioMessage.price,
        priceUnit: twilioMessage.priceUnit
      }
    };
  } catch (error) {
    console.error('Erro ao enviar mensagem via Twilio WhatsApp:', error);
    throw new Error(error.message || 'Erro ao enviar mensagem via Twilio WhatsApp');
  }
};

const sendTransactionNotification = async (to, transaction) => {
  try {
    const tipo = transaction.tipo === 'receita' ? '💰 Receita' : '💸 Despesa';
    const valor = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(transaction.valor);

    const message = `
🔔 *Nova Transação Registrada*

${tipo}
Descrição: ${transaction.descricao}
Valor: ${valor}
Categoria: ${transaction.categoria || 'Sem categoria'}
Data: ${new Date(transaction.data).toLocaleDateString('pt-BR')}

Sistema Financeiro Automático
    `.trim();

    return await sendWhatsAppMessage(to, message);
  } catch (error) {
    console.error('Erro ao enviar notificação de transação:', error);
    throw error;
  }
};

module.exports = {
  sendWhatsAppMessage,
  sendTransactionNotification
};
