const IntentRecognizer = require('./intentRecognizer');
const EntityExtractor = require('./entityExtractor');
const ActionMapper = require('./actionMapper');
const MiniIAPipeline = require('./pipeline');
const PhraseDecomposer = require('./phraseDecomposer');
const SlangNormalizer = require('./slangNormalizer');
const ContextManager = require('./contextManager');
const ValueQuantizer = require('./valueQuantizer');
const KnowledgeService = require('./knowledgeService');

class MiniIA {
  constructor() {
    this.intentRecognizer = new IntentRecognizer();
    this.entityExtractor = new EntityExtractor();
    this.actionMapper = new ActionMapper();
    this.learningService = null;
    
    this.pipeline = new MiniIAPipeline();
    this.usarPipeline = true;
    
    this.promptMestre = `
      REGRAS DO SISTEMA MINI IA (v2.0):
      1. Interpretar mensagens em linguagem natural do usuário
      2. Normalizar gírias e expressões brasileiras
      3. Decompor frases longas em fragmentos processáveis
      4. Identificar a intenção principal da mensagem
      5. Extrair parâmetros relevantes (valores, datas, categorias, etc)
      6. PRIORIZAR detecção de serviços (ajudante, diarista, pedreiro, etc) como categoria
      7. Detectar múltiplas transações em uma única frase
      8. Quantizar valores aproximados e solicitar confirmação quando necessário
      9. Usar contexto de conversas anteriores para completar informações
      10. Consultar base de conhecimento quando confiança for baixa
      11. Retornar SEMPRE um JSON estruturado com acao e parametros
      12. Marcar para revisão quando não conseguir interpretar
    `;
    
    console.log('🤖 Mini IA v2.0 inicializada com Pipeline Inteligente');
  }

  async setDatabase(db) {
    await this.pipeline.setDatabase(db);
    console.log('🔥 Mini IA conectada ao Firebase para aprendizado');
  }

  setLearningService(learningService) {
    this.learningService = learningService;
    console.log('📚 Learning Service integrado à Mini IA');
  }

  async processar(texto, options = {}) {
    if (this.usarPipeline) {
      return await this.pipeline.processar(texto, options);
    }
    return this.interpretar(texto);
  }

  async interpretarComAprendizado(texto, uid, sessionId = null) {
    try {
      if (!texto || typeof texto !== 'string' || texto.trim().length === 0) {
        return this.erroInterpretacao('Texto vazio ou inválido');
      }

      console.log(`🔍 Mini IA v2.0 analisando: "${texto}"`);

      if (this.usarPipeline) {
        const resultado = await this.pipeline.processar(texto, { uid, sessionId });
        
        if (this.learningService && uid && resultado.confianca < 60) {
          const categoriaAprendida = await this.learningService.findCategoryFromLearning(uid, texto);
          
          if (categoriaAprendida && categoriaAprendida.confidence >= 70) {
            console.log(`🎓 Usando categoria aprendida: ${categoriaAprendida.categoryId}/${categoriaAprendida.subcategoryId}`);
            resultado.parametros = resultado.parametros || {};
            resultado.parametros.categoria = categoriaAprendida.categoryId;
            resultado.parametros.subcategoria = categoriaAprendida.subcategoryId;
            resultado._meta = resultado._meta || {};
            resultado._meta.usou_aprendizado = true;
            resultado._meta.termo_aprendido = categoriaAprendida.matchedTerm;
            resultado.confianca = Math.max(resultado.confianca, categoriaAprendida.confidence);
          }
        }
        
        return resultado;
      }

      const textoNormalizado = this.normalizar(texto);

      if (this.learningService && uid) {
        const categoriaAprendida = await this.learningService.findCategoryFromLearning(uid, textoNormalizado);
        
        if (categoriaAprendida && categoriaAprendida.confidence >= 70) {
          console.log(`🎓 Usando categoria aprendida: ${categoriaAprendida.categoryId}/${categoriaAprendida.subcategoryId}`);
          
          const intencao = this.intentRecognizer.reconhecer(textoNormalizado);
          const entidades = this.entityExtractor.extrair(textoNormalizado, intencao?.tipo);
          
          entidades.categoria = categoriaAprendida.categoryId;
          entidades.subcategoria = categoriaAprendida.subcategoryId;
          entidades.matchType = categoriaAprendida.matchType;
          entidades.matchConfidence = categoriaAprendida.confidence;
          
          const acao = this.actionMapper.mapear(intencao, entidades);
          acao._meta = acao._meta || {};
          acao._meta.usou_aprendizado = true;
          acao._meta.termo_aprendido = categoriaAprendida.matchedTerm;
          
          console.log(`✅ Mini IA resultado (aprendizado):`, JSON.stringify(acao, null, 2));
          return acao;
        }
      }

      return this.interpretar(texto);

    } catch (error) {
      console.error('❌ Erro na Mini IA:', error.message);
      return this.erroInterpretacao(error.message);
    }
  }

  interpretar(texto) {
    try {
      if (!texto || typeof texto !== 'string' || texto.trim().length === 0) {
        return this.erroInterpretacao('Texto vazio ou inválido');
      }

      const textoNormalizado = this.normalizar(texto);
      console.log(`🔍 Mini IA analisando: "${textoNormalizado}"`);

      const intencao = this.intentRecognizer.reconhecer(textoNormalizado);
      
      if (!intencao || intencao.confianca < 0.3) {
        return this.erroInterpretacao('Não foi possível identificar a intenção');
      }

      const entidades = this.entityExtractor.extrair(textoNormalizado, intencao.tipo);

      const acao = this.actionMapper.mapear(intencao, entidades);

      console.log(`✅ Mini IA resultado:`, JSON.stringify(acao, null, 2));
      
      return acao;

    } catch (error) {
      console.error('❌ Erro na Mini IA:', error.message);
      return this.erroInterpretacao(error.message);
    }
  }

  normalizar(texto) {
    return texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  erroInterpretacao(mensagem = 'Não foi possível interpretar.') {
    return {
      acao: 'erro_interpretacao',
      parametros: {
        mensagem: mensagem
      },
      confianca: 0
    };
  }

  async corrigir(texto, correcao, options = {}) {
    return await this.pipeline.corrigir(texto, correcao, options);
  }

  adicionarContexto(sessionId, dados) {
    if (this.pipeline.contextManager) {
      this.pipeline.contextManager.adicionarInteracao(sessionId, dados);
    }
  }

  getContexto(sessionId) {
    if (this.pipeline.contextManager) {
      return this.pipeline.contextManager.getContexto(sessionId);
    }
    return {};
  }

  limparSessao(sessionId) {
    this.pipeline.limparSessao(sessionId);
  }

  async getEstatisticas() {
    return {
      contexto: this.pipeline.getEstatisticasContexto(),
      conhecimento: await this.pipeline.getEstatisticasConhecimento()
    };
  }

  testarInterpretacao(frases) {
    console.log('\n========== TESTE DA MINI IA v2.0 ==========\n');
    
    for (const frase of frases) {
      console.log(`\n--- Testando: "${frase}" ---`);
      const resultado = this.usarPipeline ? 
        this.pipeline.processar(frase, {}) : 
        this.interpretar(frase);
      console.log('Resultado:', JSON.stringify(resultado, null, 2));
      console.log('---');
    }
    
    console.log('\n========== FIM DO TESTE ==========\n');
  }

  async executarTestesCompletos() {
    const { executarTestes, gerarRelatorio } = require('./testDataset');
    const resultados = executarTestes(this.pipeline);
    gerarRelatorio(resultados);
    return resultados;
  }
}

const miniIA = new MiniIA();

module.exports = {
  interpretar: (texto) => miniIA.interpretar(texto),
  interpretarComAprendizado: (texto, uid, sessionId) => miniIA.interpretarComAprendizado(texto, uid, sessionId),
  processar: (texto, options) => miniIA.processar(texto, options),
  setDatabase: (db) => miniIA.setDatabase(db),
  setLearningService: (learningService) => miniIA.setLearningService(learningService),
  corrigir: (texto, correcao, options) => miniIA.corrigir(texto, correcao, options),
  adicionarContexto: (sessionId, dados) => miniIA.adicionarContexto(sessionId, dados),
  getContexto: (sessionId) => miniIA.getContexto(sessionId),
  limparSessao: (sessionId) => miniIA.limparSessao(sessionId),
  getEstatisticas: () => miniIA.getEstatisticas(),
  testarInterpretacao: (frases) => miniIA.testarInterpretacao(frases),
  executarTestesCompletos: () => miniIA.executarTestesCompletos(),
  MiniIA,
  MiniIAPipeline,
  PhraseDecomposer,
  SlangNormalizer,
  ContextManager,
  ValueQuantizer,
  KnowledgeService
};
