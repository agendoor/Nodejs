class KnowledgeService {
  constructor(db = null) {
    this.db = db;
    this.cachePatterns = new Map();
    this.cacheSynonyms = new Map();
    this.cacheTimeout = 5 * 60 * 1000;
    this.lastCacheUpdate = 0;
  }

  setDatabase(db) {
    this.db = db;
    console.log('🔥 KnowledgeService conectado ao Firebase');
  }

  async inicializar() {
    if (!this.db) {
      console.log('⚠️ KnowledgeService: Firebase não configurado, usando modo local');
      return false;
    }

    try {
      await this.carregarPatternsDoFirebase();
      await this.carregarSynonymsDoFirebase();
      console.log('✅ KnowledgeService inicializado com sucesso');
      return true;
    } catch (error) {
      console.error('❌ Erro ao inicializar KnowledgeService:', error.message);
      return false;
    }
  }

  async carregarPatternsDoFirebase() {
    if (!this.db) return;

    try {
      const snapshot = await this.db.collection('ia_knowledge').doc('patterns').get();
      if (snapshot.exists) {
        const data = snapshot.data();
        if (data.items) {
          for (const item of data.items) {
            this.cachePatterns.set(item.texto, item);
          }
        }
      }
      this.lastCacheUpdate = Date.now();
      console.log(`📚 ${this.cachePatterns.size} patterns carregados do Firebase`);
    } catch (error) {
      console.error('Erro ao carregar patterns:', error.message);
    }
  }

  async carregarSynonymsDoFirebase() {
    if (!this.db) return;

    try {
      const snapshot = await this.db.collection('ia_knowledge').doc('synonyms').get();
      if (snapshot.exists) {
        const data = snapshot.data();
        if (data.items) {
          for (const item of data.items) {
            this.cacheSynonyms.set(item.termo, item.equivale_a);
          }
        }
      }
      console.log(`📖 ${this.cacheSynonyms.size} sinônimos carregados do Firebase`);
    } catch (error) {
      console.error('Erro ao carregar synonyms:', error.message);
    }
  }

  async buscarPadrao(texto) {
    const textoNorm = this.normalizar(texto);

    if (this.cachePatterns.has(textoNorm)) {
      const pattern = this.cachePatterns.get(textoNorm);
      console.log(`✨ Pattern encontrado no cache: ${textoNorm}`);
      return pattern;
    }

    const similar = this.buscarSimilar(textoNorm);
    if (similar) {
      console.log(`🔍 Pattern similar encontrado: ${similar.texto} (${similar.similaridade}%)`);
      return similar;
    }

    if (this.db) {
      return await this.buscarNoFirebase(textoNorm);
    }

    return null;
  }

  buscarSimilar(texto) {
    let melhorMatch = null;
    let maiorSimilaridade = 0;

    for (const [key, pattern] of this.cachePatterns.entries()) {
      const similaridade = this.calcularSimilaridade(texto, key);
      if (similaridade > 0.7 && similaridade > maiorSimilaridade) {
        maiorSimilaridade = similaridade;
        melhorMatch = { ...pattern, similaridade: Math.round(similaridade * 100) };
      }
    }

    return melhorMatch;
  }

  calcularSimilaridade(texto1, texto2) {
    const tokens1 = new Set(texto1.split(/\s+/));
    const tokens2 = new Set(texto2.split(/\s+/));
    
    const intersecao = new Set([...tokens1].filter(x => tokens2.has(x)));
    const uniao = new Set([...tokens1, ...tokens2]);
    
    const jaccard = intersecao.size / uniao.size;

    const ngramsScore = this.calcularNGramsSimilaridade(texto1, texto2);

    return (jaccard * 0.6) + (ngramsScore * 0.4);
  }

  calcularNGramsSimilaridade(texto1, texto2, n = 2) {
    const ngrams1 = this.getNGrams(texto1, n);
    const ngrams2 = this.getNGrams(texto2, n);
    
    const set1 = new Set(ngrams1);
    const set2 = new Set(ngrams2);
    
    const intersecao = new Set([...set1].filter(x => set2.has(x)));
    const uniao = new Set([...set1, ...set2]);
    
    return uniao.size > 0 ? intersecao.size / uniao.size : 0;
  }

  getNGrams(texto, n) {
    const ngrams = [];
    for (let i = 0; i <= texto.length - n; i++) {
      ngrams.push(texto.substring(i, i + n));
    }
    return ngrams;
  }

  async buscarNoFirebase(texto) {
    if (!this.db) return null;

    try {
      const palavras = texto.split(/\s+/).filter(p => p.length > 2);
      
      for (const palavra of palavras) {
        const snapshot = await this.db.collection('ia_patterns')
          .where('keywords', 'array-contains', palavra)
          .limit(5)
          .get();

        if (!snapshot.empty) {
          for (const doc of snapshot.docs) {
            const pattern = doc.data();
            const similaridade = this.calcularSimilaridade(texto, pattern.texto);
            if (similaridade > 0.6) {
              return { ...pattern, id: doc.id, similaridade: Math.round(similaridade * 100) };
            }
          }
        }
      }
    } catch (error) {
      console.error('Erro ao buscar no Firebase:', error.message);
    }

    return null;
  }

  async salvarPattern(dados) {
    const pattern = {
      texto: this.normalizar(dados.texto),
      categoria: dados.categoria,
      subcategoria: dados.subcategoria || null,
      confianca: dados.confianca || 100,
      keywords: this.extrairKeywords(dados.texto),
      criadoEm: new Date().toISOString(),
      fonte: dados.fonte || 'aprendizado'
    };

    this.cachePatterns.set(pattern.texto, pattern);

    if (this.db) {
      try {
        await this.db.collection('ia_patterns').add(pattern);
        console.log(`💾 Pattern salvo no Firebase: ${pattern.texto}`);
      } catch (error) {
        console.error('Erro ao salvar pattern:', error.message);
      }
    }

    return pattern;
  }

  async salvarCorrecao(dados) {
    const correcao = {
      textoOriginal: dados.textoOriginal,
      interpretacaoErrada: dados.interpretacaoErrada,
      correcaoUsuario: dados.correcaoUsuario,
      uid: dados.uid || null,
      timestamp: new Date().toISOString(),
      processado: false
    };

    if (this.db) {
      try {
        await this.db.collection('ia_corrections').add(correcao);
        console.log(`📝 Correção salva para revisão`);

        await this.salvarPattern({
          texto: dados.textoOriginal,
          categoria: dados.correcaoUsuario.categoria,
          subcategoria: dados.correcaoUsuario.subcategoria,
          confianca: 90,
          fonte: 'correcao_usuario'
        });
      } catch (error) {
        console.error('Erro ao salvar correção:', error.message);
      }
    }

    return correcao;
  }

  async salvarSinonimo(termo, equivaleA) {
    this.cacheSynonyms.set(this.normalizar(termo), equivaleA);

    if (this.db) {
      try {
        await this.db.collection('ia_synonyms').add({
          termo: this.normalizar(termo),
          equivale_a: equivaleA,
          criadoEm: new Date().toISOString()
        });
        console.log(`📖 Sinônimo salvo: ${termo} → ${equivaleA}`);
      } catch (error) {
        console.error('Erro ao salvar sinônimo:', error.message);
      }
    }
  }

  getSinonimo(termo) {
    return this.cacheSynonyms.get(this.normalizar(termo));
  }

  aplicarSinonimos(texto) {
    let resultado = texto;
    
    for (const [termo, equivalente] of this.cacheSynonyms.entries()) {
      const regex = new RegExp(`\\b${termo}\\b`, 'gi');
      resultado = resultado.replace(regex, equivalente);
    }

    return resultado;
  }

  async marcarParaRevisao(dados) {
    if (!this.db) {
      console.log('⚠️ Firebase não configurado, revisão não salva');
      return;
    }

    try {
      await this.db.collection('ia_pending_review').add({
        texto: dados.texto,
        interpretacao: dados.interpretacao,
        confianca: dados.confianca,
        motivo: dados.motivo || 'confianca_baixa',
        uid: dados.uid || null,
        sessionId: dados.sessionId || null,
        timestamp: new Date().toISOString()
      });
      console.log(`🔄 Marcado para revisão: "${dados.texto}"`);
    } catch (error) {
      console.error('Erro ao marcar para revisão:', error.message);
    }
  }

  normalizar(texto) {
    return texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  extrairKeywords(texto) {
    const stopwords = ['de', 'da', 'do', 'em', 'no', 'na', 'para', 'pra', 'pro', 
                       'com', 'por', 'que', 'um', 'uma', 'o', 'a', 'os', 'as',
                       'meu', 'minha', 'seu', 'sua', 'e', 'ou'];
    
    return texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .split(/\s+/)
      .filter(p => p.length > 2 && !stopwords.includes(p));
  }

  async getEstatisticas() {
    return {
      patternsEmCache: this.cachePatterns.size,
      sinonimosEmCache: this.cacheSynonyms.size,
      ultimaAtualizacao: this.lastCacheUpdate
    };
  }

  limparCache() {
    this.cachePatterns.clear();
    this.cacheSynonyms.clear();
    this.lastCacheUpdate = 0;
    console.log('🧹 Cache do KnowledgeService limpo');
  }
}

module.exports = KnowledgeService;
