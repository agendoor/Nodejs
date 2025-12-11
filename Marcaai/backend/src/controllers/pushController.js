const pushService = require('../services/pushNotificationService');

const subscribe = async (req, res) => {
  try {
    const { subscription } = req.body;
    const userId = req.user?.uid || req.body.userId;
    
    if (!subscription || !userId) {
      return res.status(400).json({
        success: false,
        message: 'Dados de inscrição inválidos'
      });
    }
    
    const result = await pushService.savePushSubscription(userId, subscription);
    
    res.status(200).json({
      success: true,
      message: 'Inscrição salva com sucesso',
      data: result
    });
  } catch (error) {
    console.error('Erro ao salvar inscrição push:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao salvar inscrição'
    });
  }
};

const unsubscribe = async (req, res) => {
  try {
    const { endpoint } = req.body;
    const userId = req.user?.uid;
    
    if (!endpoint || !userId) {
      return res.status(400).json({
        success: false,
        message: 'Dados inválidos'
      });
    }
    
    const result = await pushService.removePushSubscription(userId, endpoint);
    
    res.status(200).json({
      success: true,
      message: 'Inscrição removida com sucesso',
      data: result
    });
  } catch (error) {
    console.error('Erro ao remover inscrição push:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao remover inscrição'
    });
  }
};

const getReminders = async (req, res) => {
  try {
    const userId = req.user?.uid;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Usuário não autenticado'
      });
    }
    
    const reminders = await pushService.getDueRemindersForUser(userId);
    
    res.status(200).json({
      success: true,
      data: reminders
    });
  } catch (error) {
    console.error('Erro ao buscar lembretes:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao buscar lembretes'
    });
  }
};

const sendTestNotification = async (req, res) => {
  try {
    const userId = req.user?.uid;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Usuário não autenticado'
      });
    }
    
    const result = await pushService.sendReminderNotification(userId, {
      title: 'Teste MarcaAI',
      body: 'Esta é uma notificação de teste!',
      tag: 'test-notification'
    });
    
    res.status(200).json({
      success: true,
      message: 'Notificação de teste enviada',
      data: result
    });
  } catch (error) {
    console.error('Erro ao enviar notificação de teste:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erro ao enviar notificação'
    });
  }
};

module.exports = {
  subscribe,
  unsubscribe,
  getReminders,
  sendTestNotification
};
