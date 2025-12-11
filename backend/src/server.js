const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
require('dotenv').config();

const { initializeFirebase } = require('./config/firebase');
const { createAuthAdapter } = require('./auth/authFactory');
const corsOptions = require('./config/corsConfig');
const authRoutes = require('./routes/authRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const receiptRoutes = require('./routes/receiptRoutes');
const whatsappRoutes = require('./routes/whatsappRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const accountRoutes = require('./routes/accountRoutes');
const insightsRoutes = require('./routes/insightsRoutes');
const recurringTransactionRoutes = require('./routes/recurringTransactionRoutes');
const pushRoutes = require('./routes/pushRoutes');
const recurringTransactionService = require('./services/recurringTransactionService');
const pushNotificationService = require('./services/pushNotificationService');

const app = express();
const PORT = process.env.PORT || 3001;

app.set('trust proxy', 1);

app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const { captureRequestData } = require('./middlewares/auditMiddleware');
app.use(captureRequestData);

try {
  initializeFirebase();
  createAuthAdapter();
} catch (error) {
  console.error('Erro ao inicializar Firebase:', error);
}

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Backend Sistema Financeiro está rodando',
    timestamp: new Date().toISOString()
  });
});


app.use('/api/auth', authRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/receipts', receiptRoutes);
app.use('/api/whatsapp', whatsappRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/accounts', accountRoutes);
app.use('/api/insights', insightsRoutes);
app.use('/api/recurring-transactions', recurringTransactionRoutes);
app.use('/api/push', pushRoutes);

app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({
    success: false,
    message: 'Erro interno do servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

cron.schedule('0 0 * * *', async () => {
  console.log('⏰ Executando job de transações recorrentes às 00:00');
  try {
    await recurringTransactionService.processRecurringTransactions();
  } catch (error) {
    console.error('❌ Erro ao processar transações recorrentes:', error);
  }
}, {
  timezone: "America/Sao_Paulo"
});

cron.schedule('0 8 * * *', async () => {
  console.log('🔔 Verificando lembretes de contas às 08:00');
  try {
    await pushNotificationService.checkAndSendDueReminders();
  } catch (error) {
    console.error('❌ Erro ao verificar lembretes:', error);
  }
}, {
  timezone: "America/Sao_Paulo"
});

console.log('📅 Job scheduler configurado: Transações recorrentes processadas diariamente às 00:00');
console.log('🔔 Job scheduler configurado: Lembretes de contas verificados diariamente às 08:00');

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Servidor rodando em http://0.0.0.0:${PORT}`);
  console.log(`📊 Ambiente: ${process.env.NODE_ENV || 'development'}`);
});
