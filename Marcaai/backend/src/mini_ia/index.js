const IntentRecognizer = require('./intentRecognizer');
const EntityExtractor = require('./entityExtractor');
const ActionMapper = require('./actionMapper');

class MiniIA {
  constructor() {
    this.intentRecognizer = new IntentRecognizer();
    this.entityExtractor = new EntityExtractor();
    this.actionMapper = new ActionMapper();
    this.learningService = null;
    
    this.promptMestre = `
      REGRAS DO SISTEMA MINI IA:
      1. Interpretar mensagens em linguagem natural do usuário
      2. Identificar a intenção principal da mensagem
      3. Extrair parâmetros relevantes (valores, datas, categorias, etc)
      4. PRIORIZAR detecção de serviços (ajudante, diarista, pedreiro, etc) como categoria
      5. Retornar SEMPRE um JSON estruturado com acao e parametros
      6. Em caso de dúvida, retornar erro_interpretacao
      7. Usar aprendizado do usuário quando disponível
    `;
    
    console.log('🤖 Mini IA inicializada com sucesso (versão aprimorada)');
  }

  setLearningService(learningService) {
    this.learningService = learningService;
    console.log('📚 Learning Service integrado à Mini IA');
  }

  async interpretarComAprendizado(texto, uid) {
    try {
      if (!texto || typeof texto !== 'string' || texto.trim().length === 0) {
        return this.erroInterpretacao('Texto vazio ou inválido');
      }

      const textoNormalizado = this.normalizar(texto);
      console.log(`🔍 Mini IA analisando (com aprendizado): "${textoNormalizado}"`);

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
      console.error('❌ Erro na Mini IA (com aprendizado):', error.message);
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
      }
    };
  }

  testarInterpretacao(frases) {
    console.log('\n========== TESTE DA MINI IA ==========\n');
    
    for (const frase of frases) {
      console.log(`\n--- Testando: "${frase}" ---`);
      const resultado = this.interpretar(frase);
      console.log('Resultado:', JSON.stringify(resultado, null, 2));
      console.log('---');
    }
    
    console.log('\n========== FIM DO TESTE ==========\n');
  }
}

const miniIA = new MiniIA();

module.exports = {
  interpretar: (texto) => miniIA.interpretar(texto),
  interpretarComAprendizado: (texto, uid) => miniIA.interpretarComAprendizado(texto, uid),
  setLearningService: (learningService) => miniIA.setLearningService(learningService),
  testarInterpretacao: (frases) => miniIA.testarInterpretacao(frases),
  MiniIA
};
