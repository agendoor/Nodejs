const dataLayer = require('./dataLayer');
const webpush = require('web-push');

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const VAPID_EMAIL = process.env.VAPID_EMAIL || 'mailto:contato@marcaai.com';

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(VAPID_EMAIL, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
  console.log('✅ Web Push configurado com chaves VAPID');
} else {
  console.warn('⚠️ Chaves VAPID não configuradas - Push notifications desabilitadas');
}

const savePushSubscription = async (userId, subscription) => {
  try {
    const existingSubscriptions = await getPushSubscriptions(userId);
    
    const endpointExists = existingSubscriptions.some(
      sub => sub.endpoint === subscription.endpoint
    );
    
    if (!endpointExists) {
      await dataLayer.addPushSubscription(userId, {
        ...subscription,
        createdAt: new Date().toISOString()
      });
    }
    
    return { success: true, message: 'Inscrição salva com sucesso' };
  } catch (error) {
    console.error('Erro ao salvar inscrição push:', error);
    throw error;
  }
};

const removePushSubscription = async (userId, endpoint) => {
  try {
    await dataLayer.removePushSubscription(userId, endpoint);
    return { success: true, message: 'Inscrição removida com sucesso' };
  } catch (error) {
    console.error('Erro ao remover inscrição push:', error);
    throw error;
  }
};

const getPushSubscriptions = async (userId) => {
  try {
    return await dataLayer.getPushSubscriptions(userId) || [];
  } catch (error) {
    console.error('Erro ao buscar inscrições push:', error);
    return [];
  }
};

const sendPushNotification = async (subscription, payload) => {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    console.warn('⚠️ Push notification não enviada - Chaves VAPID não configuradas');
    return { 
      success: false, 
      message: 'Chaves VAPID não configuradas',
      payload
    };
  }

  try {
    const pushPayload = JSON.stringify(payload);
    
    const pushSubscription = {
      endpoint: subscription.endpoint,
      keys: {
        p256dh: subscription.keys?.p256dh,
        auth: subscription.keys?.auth
      }
    };

    await webpush.sendNotification(pushSubscription, pushPayload);
    
    console.log(`✅ Push notification enviada para: ${subscription.endpoint.substring(0, 50)}...`);
    
    return { 
      success: true, 
      message: 'Notificação enviada com sucesso',
      payload
    };
  } catch (error) {
    console.error('❌ Erro ao enviar push notification:', error.message);
    
    if (error.statusCode === 410 || error.statusCode === 404) {
      console.log('🗑️ Subscription expirada ou inválida, removendo...');
      return { 
        success: false, 
        message: 'Subscription expirada',
        expired: true,
        payload
      };
    }
    
    return { 
      success: false, 
      message: error.message,
      payload
    };
  }
};

const sendReminderNotification = async (userId, reminderData) => {
  try {
    const subscriptions = await getPushSubscriptions(userId);
    
    if (subscriptions.length === 0) {
      console.log(`Usuário ${userId} não tem inscrições push`);
      return { success: false, message: 'Nenhuma inscrição encontrada' };
    }
    
    const payload = {
      title: reminderData.title || 'Lembrete MarcaAI',
      body: reminderData.body || 'Você tem uma conta a vencer!',
      icon: '/images/logo-marcaai-icon.svg',
      badge: '/images/logo-marcaai-icon.svg',
      tag: reminderData.tag || 'reminder',
      data: {
        url: reminderData.url || '/recorrentes',
        recurringId: reminderData.recurringId,
        type: 'reminder'
      }
    };
    
    const results = await Promise.all(
      subscriptions.map(async (sub) => {
        const result = await sendPushNotification(sub, payload);
        
        if (result.expired && sub.endpoint) {
          console.log(`🗑️ Removendo subscription expirada para usuário ${userId}`);
          try {
            await dataLayer.removePushSubscription(userId, sub.endpoint);
          } catch (removeError) {
            console.error('Erro ao remover subscription expirada:', removeError);
          }
        }
        
        return result;
      })
    );
    
    const successCount = results.filter(r => r.success).length;
    const failedCount = results.filter(r => !r.success).length;
    const expiredCount = results.filter(r => r.expired).length;
    
    const allFailed = successCount === 0 && results.length > 0;
    const partialSuccess = successCount > 0 && failedCount > 0;
    
    return { 
      success: successCount > 0,
      partialSuccess,
      message: allFailed 
        ? `Falha ao enviar para ${failedCount} dispositivo(s)` 
        : partialSuccess
          ? `Enviado para ${successCount}/${results.length} dispositivo(s)`
          : `Notificação enviada para ${successCount} dispositivo(s)`,
      stats: {
        total: results.length,
        success: successCount,
        failed: failedCount,
        expired: expiredCount
      },
      results
    };
  } catch (error) {
    console.error('Erro ao enviar notificação de lembrete:', error);
    throw error;
  }
};

const checkAndSendDueReminders = async () => {
  try {
    console.log('🔔 Verificando contas a vencer...');
    
    const allRecurring = await dataLayer.getAllRecurringTransactions();
    const today = new Date();
    const todayDay = today.getDate();
    
    for (const recurring of allRecurring) {
      if (!recurring.notificarAntes && !recurring.lembreteAntecedencia) continue;
      
      const dueDay = recurring.diaDoMes || recurring.diaVencimento;
      const reminderDays = recurring.diasNotificacao || recurring.lembreteAntecedencia || 1;
      
      if (!dueDay) continue;
      
      let daysUntilDue = dueDay - todayDay;
      if (daysUntilDue < 0) daysUntilDue += 30;
      
      if (daysUntilDue <= reminderDays && daysUntilDue >= 0) {
        console.log(`📢 Enviando lembrete para: ${recurring.descricao} (vence em ${daysUntilDue} dia(s))`);
        
        const isToday = daysUntilDue === 0;
        const title = isToday ? 'Conta vence HOJE!' : 'Conta a Vencer';
        const body = isToday 
          ? `${recurring.descricao} vence hoje! ${recurring.isVariavel ? 'Valor variável' : `Valor: R$ ${recurring.valor?.toFixed(2)}`}`
          : `${recurring.descricao} vence em ${daysUntilDue} dia(s) - ${recurring.isVariavel ? 'Valor variável' : `R$ ${recurring.valor?.toFixed(2)}`}`;
        
        await sendReminderNotification(recurring.userId, {
          title,
          body,
          tag: `reminder-${recurring.id}`,
          recurringId: recurring.id,
          url: '/recorrentes'
        });
      }
    }
    
    console.log('✅ Verificação de lembretes concluída');
  } catch (error) {
    console.error('❌ Erro ao verificar lembretes:', error);
  }
};

const getDueRemindersForUser = async (userId) => {
  try {
    const recurring = await dataLayer.getUserRecurringTransactions(userId);
    const today = new Date();
    const todayDay = today.getDate();
    
    const dueReminders = [];
    
    for (const item of recurring) {
      if (!item.notificarAntes && !item.lembreteAntecedencia) continue;
      
      const dueDay = item.diaDoMes || item.diaVencimento;
      const reminderDays = item.diasNotificacao || item.lembreteAntecedencia || 1;
      
      if (!dueDay) continue;
      
      let daysUntilDue = dueDay - todayDay;
      if (daysUntilDue < 0) daysUntilDue += 30;
      
      if (daysUntilDue <= reminderDays && daysUntilDue >= 0) {
        dueReminders.push({
          ...item,
          daysUntilDue,
          venceHoje: daysUntilDue === 0
        });
      }
    }
    
    return dueReminders.sort((a, b) => a.daysUntilDue - b.daysUntilDue);
  } catch (error) {
    console.error('Erro ao buscar lembretes do usuário:', error);
    return [];
  }
};

module.exports = {
  savePushSubscription,
  removePushSubscription,
  getPushSubscriptions,
  sendPushNotification,
  sendReminderNotification,
  checkAndSendDueReminders,
  getDueRemindersForUser
};
