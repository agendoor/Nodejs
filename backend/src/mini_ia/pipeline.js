const PhraseDecomposer = require('./phraseDecomposer');
const SlangNormalizer = require('./slangNormalizer');
const ContextManager = require('./contextManager');
const ValueQuantizer = require('./valueQuantizer');
const KnowledgeService = require('./knowledgeService');
const IntentRecognizer = require('./intentRecognizer');
const EntityExtractor = require('./entityExtractor');
const ActionMapper = require('./actionMapper');

class MiniIAPipeline {
  constructor(options = {}) {
    this.decomposer = new PhraseDecomposer();
    this.normalizer = new SlangNormalizer();
    this.contextManager = new ContextManager();
    this.quantizer = new ValueQuantizer();
    this.knowledgeService = new KnowledgeService();
    this.intentRecognizer = new IntentRecognizer();
    this.entityExtractor = new EntityExtractor();
    this.actionMapper = new ActionMapper();

    this.CONFIANCA_MINIMA = options.confiancaMinima || 60;
    this.CONFIANCA_FALLBACK = options.confiancaFallback || 40;

    console.log('🚀 MiniIA Pipeline inicializado');
  }

  async setDatabase(db) {
    this.knowledgeService.setDatabase(db);
    await this.knowledgeService.inicializar();
  }

  async processar(texto, options = {}) {
    const { sessionId, uid } = options;
    const startTime = Date.now();

    console.log('\n' + '='.repeat(60));
    console.log(`🧠 PIPELINE: Processando "${texto}"`);
    console.log('='.repeat(60));

    try {
      const normalizado = this.normalizer.normalizar(texto);
      console.log(`\n📝 Etapa 1 - Normalização concluída`);

      const decomposto = this.decomposer.decompor(normalizado.textoNormalizado);
      console.log(`📝 Etapa 2 - Decomposição: tipo=${decomposto.tipo}`);

      if (decomposto.tipo === 'multipla') {
        return await this.processarMultiplasTransacoes(decomposto, normalizado, options);
      }

      let resultado = null;

      for (const fragmento of decomposto.fragmentos) {
        resultado = await this.processarFragmento(fragmento, normalizado, options);
        
        if (resultado && resultado.confianca >= this.CONFIANCA_MINIMA) {
          break;
        }
      }

      if (!resultado || resultado.confianca < this.CONFIANCA_MINIMA) {
        console.log(`\n🔄 Etapa 3 - Fallback: consultando base de conhecimento...`);
        resultado = await this.fallbackConhecimento(texto, resultado, options);
      }

      if (resultado && resultado.confianca < this.CONFIANCA_FALLBACK) {
        console.log(`\n⚠️ Confiança muito baixa (${resultado.confianca}%), marcando para revisão`);
        await this.knowledgeService.marcarParaRevisao({
          texto,
          interpretacao: resultado,
          confianca: resultado.confianca,
          uid,
          sessionId
        });
        resultado.requerConfirmacao = true;
      }

      if (sessionId && resultado) {
        resultado = this.aplicarContexto(resultado, sessionId);
      }

      if (resultado && resultado.parametros && resultado.parametros.valor) {
        resultado = this.aplicarQuantizacao(resultado, texto);
      }

      if (sessionId && resultado) {
        this.contextManager.adicionarInteracao(sessionId, {
          texto,
          intencao: resultado.acao,
          entidades: resultado.parametros,
          acao: resultado.acao,
          sucesso: resultado.acao !== 'erro_interpretacao'
        });
      }

      const elapsed = Date.now() - startTime;
      console.log(`\n✅ Pipeline concluído em ${elapsed}ms`);
      console.log('='.repeat(60) + '\n');

      return {
        ...resultado,
        _pipeline: {
          tempoProcessamento: elapsed,
          fragmentos: decomposto.fragmentos.length,
          usouFallback: resultado._usouFallback || false,
          usouContexto: resultado._usouContexto || false,
          metadadosNormalizacao: normalizado.metadados
        }
      };

    } catch (error) {
      console.error('❌ Erro no pipeline:', error);
      return {
        acao: 'erro_interpretacao',
        parametros: { mensagem: error.message },
        confianca: 0
      };
    }
  }

  async processarFragmento(fragmento, normalizado, options) {
    const textoProcessar = typeof fragmento === 'string' ? fragmento : fragmento.texto;
    
    const intencao = this.intentRecognizer.reconhecer(textoProcessar);
    
    if (!intencao || intencao.confianca < 0.2) {
      return null;
    }

    const entidades = this.entityExtractor.extrair(textoProcessar, intencao.tipo);

    if (typeof fragmento === 'object' && fragmento.valor) {
      entidades.valor = fragmento.valor;
      if (fragmento.aproximado) {
        entidades._valorAproximado = true;
      }
    }

    const acao = this.actionMapper.mapear(intencao, entidades);

    return {
      ...acao,
      confianca: Math.round(intencao.confianca * 100)
    };
  }

  async processarMultiplasTransacoes(decomposto, normalizado, options) {
    console.log(`\n🔢 Processando ${decomposto.quantidade} transações múltiplas`);

    const transacoes = [];
    const textoBase = decomposto.fragmentos[0]?.texto || decomposto.textoOriginal;
    
    const intencao = this.intentRecognizer.reconhecer(textoBase);
    const entidadesBase = this.entityExtractor.extrair(textoBase, intencao?.tipo);

    for (const fragmento of decomposto.fragmentos) {
      const entidades = {
        ...entidadesBase,
        valor: fragmento.valor,
        _valorAproximado: fragmento.aproximado,
        _indiceTransacao: fragmento.indice
      };

      const acao = this.actionMapper.mapear(intencao, entidades);
      transacoes.push(acao);
    }

    const resumo = this.quantizer.gerarResumoMultiplo(
      transacoes.map(t => ({ valor: t.parametros?.valor || 0 }))
    );

    return {
      acao: 'adicionar_transacoes_multiplas',
      parametros: {
        transacoes,
        quantidade: decomposto.quantidade,
        valorTotal: decomposto.valorTotal,
        valorUnitario: decomposto.valorUnitario
      },
      confianca: intencao ? Math.round(intencao.confianca * 100) : 50,
      requerConfirmacao: decomposto.aproximado || transacoes.length > 2,
      resumo: resumo.resumo,
      _pipeline: {
        tipoProcessamento: 'multiplas_transacoes',
        aproximado: decomposto.aproximado
      }
    };
  }

  async fallbackConhecimento(texto, resultadoAtual, options) {
    const pattern = await this.knowledgeService.buscarPadrao(texto);

    if (pattern && pattern.confianca >= 70) {
      console.log(`✨ Pattern encontrado: ${pattern.categoria}/${pattern.subcategoria}`);
      
      const entidadesAtuais = resultadoAtual?.parametros || {};
      
      return {
        acao: resultadoAtual?.acao || 'adicionar_transacao',
        parametros: {
          ...entidadesAtuais,
          categoria: pattern.categoria,
          subcategoria: pattern.subcategoria
        },
        confianca: pattern.similaridade || pattern.confianca,
        _usouFallback: true,
        _fontePattern: pattern.fonte || 'firebase'
      };
    }

    if (resultadoAtual) {
      return { ...resultadoAtual, _usouFallback: true };
    }

    return {
      acao: 'erro_interpretacao',
      parametros: { mensagem: 'Não consegui entender. Pode reformular?' },
      confianca: 0,
      _usouFallback: true
    };
  }

  aplicarContexto(resultado, sessionId) {
    if (!resultado.parametros) return resultado;

    const entidadesCompletas = this.contextManager.completarEntidadesComContexto(
      sessionId,
      resultado.parametros
    );

    const usouContexto = entidadesCompletas._fontesContexto && 
                         Object.keys(entidadesCompletas._fontesContexto).length > 0;

    return {
      ...resultado,
      parametros: entidadesCompletas,
      _usouContexto: usouContexto
    };
  }

  aplicarQuantizacao(resultado, textoOriginal) {
    const valorOriginal = resultado.parametros.valor;
    const quantizado = this.quantizer.quantizar(textoOriginal, valorOriginal);

    return {
      ...resultado,
      parametros: {
        ...resultado.parametros,
        valor: quantizado.valor,
        _quantizacao: {
          valorOriginal: quantizado.valorOriginal,
          precisao: quantizado.precisao,
          confianca: quantizado.confianca,
          tipoValor: quantizado.tipoValor
        }
      },
      requerConfirmacao: resultado.requerConfirmacao || quantizado.confirmacaoRecomendada
    };
  }

  async corrigir(texto, correcao, options = {}) {
    const { uid } = options;

    const interpretacaoAtual = await this.processar(texto, options);

    await this.knowledgeService.salvarCorrecao({
      textoOriginal: texto,
      interpretacaoErrada: interpretacaoAtual,
      correcaoUsuario: correcao,
      uid
    });

    console.log(`📚 Correção registrada e aprendida`);

    return {
      sucesso: true,
      mensagem: 'Entendi! Vou lembrar disso para as próximas vezes.'
    };
  }

  getEstatisticasContexto() {
    return this.contextManager.getEstatisticas();
  }

  async getEstatisticasConhecimento() {
    return await this.knowledgeService.getEstatisticas();
  }

  limparSessao(sessionId) {
    this.contextManager.limparSessao(sessionId);
  }
}

module.exports = MiniIAPipeline;
