const dataLayer = require('./dataLayer');
const axios = require('axios');

const WHATSAPP_API_URL = 'https://graph.facebook.com/v22.0';
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;

const sendTemplateMessage = async (to, templateName = 'hello_world', languageCode = 'en_US') => {
  try {
    if (!ACCESS_TOKEN || !PHONE_NUMBER_ID) {
      throw new Error('Credenciais do WhatsApp não configuradas. Configure WHATSAPP_ACCESS_TOKEN e WHATSAPP_PHONE_NUMBER_ID');
    }

    const url = `${WHATSAPP_API_URL}/${PHONE_NUMBER_ID}/messages`;
    
    const payload = {
      messaging_product: 'whatsapp',
      to: to,
      type: 'template',
      template: {
        name: templateName,
        language: {
          code: languageCode
        }
      }
    };

    const response = await axios.post(url, payload, {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    return {
      success: true,
      messageId: response.data.messages[0].id,
      waId: response.data.contacts[0].wa_id,
      data: response.data
    };
  } catch (error) {
    console.error('Erro ao enviar mensagem WhatsApp:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error?.message || 'Erro ao enviar mensagem via WhatsApp');
  }
};

const sendTextMessage = async (to, text) => {
  try {
    if (!ACCESS_TOKEN || !PHONE_NUMBER_ID) {
      throw new Error('Credenciais do WhatsApp não configuradas');
    }

    const url = `${WHATSAPP_API_URL}/${PHONE_NUMBER_ID}/messages`;
    
    const payload = {
      messaging_product: 'whatsapp',
      to: to,
      type: 'text',
      text: {
        body: text
      }
    };

    console.log(`📤 Enviando mensagem via API para ${to}...`);
    console.log(`📍 URL: ${url}`);

    const response = await axios.post(url, payload, {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`✅ API respondeu:`, response.data);

    return {
      success: true,
      messageId: response.data.messages[0].id,
      waId: response.data.contacts[0].wa_id,
      data: response.data
    };
  } catch (error) {
    console.error('❌ ERRO DETALHADO ao enviar mensagem:');
    console.error('   Status:', error.response?.status);
    console.error('   Dados:', error.response?.data);
    console.error('   Mensagem:', error.message);
    throw new Error(error.response?.data?.error?.message || 'Erro ao enviar mensagem de texto');
  }
};

const prepareReceiptForWhatsApp = async (uid, params) => {
  try {
    const { descricao, filtro } = params;

    let receipts = await dataLayer.getReceipts(uid);

    if (filtro?.data) {
      receipts = receipts.filter(r => r.criadoEm >= filtro.data);
    }
    if (filtro?.categoria) {
      receipts = receipts.filter(r => r.categoria === filtro.categoria);
    }

    receipts = receipts.slice(0, 10);

    return {
      mensagem: 'Estrutura preparada para WhatsApp API',
      totalComprovantes: receipts.length,
      comprovantes: receipts,
      proximosPassos: [
        '1. Configurar WhatsApp Business API',
        '2. Obter credenciais de acesso',
        '3. Implementar envio de mensagens',
        '4. Implementar envio de arquivos'
      ]
    };
  } catch (error) {
    throw error;
  }
};

const getMediaUrl = async (mediaId) => {
  try {
    if (!ACCESS_TOKEN) {
      throw new Error('WHATSAPP_ACCESS_TOKEN não configurado');
    }

    const url = `${WHATSAPP_API_URL}/${mediaId}`;
    
    console.log(`📥 Obtendo URL da mídia: ${mediaId}`);

    const response = await axios.get(url, {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`
      }
    });

    const mediaUrl = response.data.url;
    console.log(`✅ URL da mídia obtida: ${mediaUrl}`);

    return mediaUrl;
  } catch (error) {
    console.error('❌ Erro ao obter URL da mídia:', error.response?.data || error.message);
    throw new Error('Erro ao obter URL da mídia do WhatsApp');
  }
};

module.exports = {
  prepareReceiptForWhatsApp,
  sendTemplateMessage,
  sendTextMessage,
  getMediaUrl
};
