const insightsService = require('../services/insightsService');

const getInsights = async (req, res) => {
  try {
    const userId = req.user.uid;
    const insights = await insightsService.generateInsights(userId);
    res.json(insights);
  } catch (error) {
    console.error('Erro ao obter insights:', error);
    res.status(500).json({ error: 'Erro ao obter insights financeiros' });
  }
};

const getMetasProgress = async (req, res) => {
  try {
    const userId = req.user.uid;
    const progress = await insightsService.getMetasProgress(userId);
    res.json({ success: true, data: progress });
  } catch (error) {
    console.error('Erro ao obter progresso das metas:', error);
    res.status(500).json({ error: 'Erro ao obter progresso das metas' });
  }
};

const getProjecaoMensal = async (req, res) => {
  try {
    const userId = req.user.uid;
    const projecao = await insightsService.getProjecaoMensal(userId);
    res.json({ success: true, data: projecao });
  } catch (error) {
    console.error('Erro ao obter projeção mensal:', error);
    res.status(500).json({ error: 'Erro ao obter projeção mensal' });
  }
};

module.exports = {
  getInsights,
  getMetasProgress,
  getProjecaoMensal
};
