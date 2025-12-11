class ContextManager {
  constructor() {
    this.sessoes = new Map();
    this.WINDOW_SIZE = 3;
    this.SESSION_TIMEOUT = 30 * 60 * 1000;
    this.cleanupInterval = null;
    this.startCleanup();
  }

  startCleanup() {
    this.cleanupInterval = setInterval(() => {
      this.limparSessoesExpiradas();
    }, 5 * 60 * 1000);
  }

  stopCleanup() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
  }

  getSession(sessionId) {
    if (!this.sessoes.has(sessionId)) {
      this.sessoes.set(sessionId, {
        id: sessionId,
        interacoes: [],
        ultimaAtualizacao: Date.now(),
        contextoAtual: {}
      });
    }
    
    const sessao = this.sessoes.get(sessionId);
    sessao.ultimaAtualizacao = Date.now();
    return sessao;
  }

  adicionarInteracao(sessionId, dados) {
    const sessao = this.getSession(sessionId);
    
    const interacao = {
      timestamp: Date.now(),
      texto: dados.texto,
      intencao: dados.intencao,
      entidades: dados.entidades || {},
      acao: dados.acao,
      sucesso: dados.sucesso !== false
    };

    sessao.interacoes.push(interacao);

    if (sessao.interacoes.length > this.WINDOW_SIZE) {
      sessao.interacoes = sessao.interacoes.slice(-this.WINDOW_SIZE);
    }

    this.atualizarContexto(sessao, interacao);

    console.log(`📍 Contexto atualizado para sessão ${sessionId}:`, sessao.contextoAtual);
    
    return sessao;
  }

  atualizarContexto(sessao, interacao) {
    const ctx = sessao.contextoAtual;

    if (interacao.entidades.categoria) {
      ctx.ultimaCategoria = interacao.entidades.categoria;
      ctx.ultimaCategoriaTimestamp = interacao.timestamp;
    }

    if (interacao.entidades.subcategoria) {
      ctx.ultimaSubcategoria = interacao.entidades.subcategoria;
    }

    if (interacao.entidades.conta) {
      ctx.ultimaConta = interacao.entidades.conta;
      ctx.ultimaContaTimestamp = interacao.timestamp;
    }

    if (interacao.entidades.tipo_transacao) {
      ctx.ultimoTipo = interacao.entidades.tipo_transacao;
    }

    if (interacao.entidades.valor) {
      ctx.ultimoValor = interacao.entidades.valor;
      ctx.ultimoValorTimestamp = interacao.timestamp;
    }

    if (interacao.acao) {
      ctx.ultimaAcao = interacao.acao;
    }

    if (interacao.intencao) {
      ctx.ultimaIntencao = interacao.intencao;
    }
  }

  getContexto(sessionId) {
    const sessao = this.getSession(sessionId);
    return sessao.contextoAtual;
  }

  completarEntidadesComContexto(sessionId, entidades) {
    const contexto = this.getContexto(sessionId);
    const entidadesCompletas = { ...entidades };
    const fontes = {};

    if (!entidadesCompletas.categoria && contexto.ultimaCategoria) {
      const idade = Date.now() - (contexto.ultimaCategoriaTimestamp || 0);
      if (idade < 5 * 60 * 1000) {
        entidadesCompletas.categoria = contexto.ultimaCategoria;
        fontes.categoria = 'contexto';
        
        if (contexto.ultimaSubcategoria) {
          entidadesCompletas.subcategoria = contexto.ultimaSubcategoria;
          fontes.subcategoria = 'contexto';
        }
      }
    }

    if (!entidadesCompletas.conta && contexto.ultimaConta) {
      const idade = Date.now() - (contexto.ultimaContaTimestamp || 0);
      if (idade < 5 * 60 * 1000) {
        entidadesCompletas.conta = contexto.ultimaConta;
        fontes.conta = 'contexto';
      }
    }

    if (!entidadesCompletas.tipo_transacao && contexto.ultimoTipo) {
      entidadesCompletas.tipo_transacao = contexto.ultimoTipo;
      fontes.tipo_transacao = 'contexto';
    }

    if (Object.keys(fontes).length > 0) {
      entidadesCompletas._fontesContexto = fontes;
      console.log(`🔗 Entidades completadas com contexto:`, fontes);
    }

    return entidadesCompletas;
  }

  detectarReferencia(texto) {
    const referencias = {
      'isso': 'ultimo_item',
      'esse': 'ultimo_item',
      'essa': 'ultimo_item',
      'esse mesmo': 'ultimo_item',
      'o mesmo': 'ultimo_item',
      'a mesma': 'ultimo_item',
      'igual': 'ultimo_item',
      'de novo': 'repetir',
      'mais um': 'repetir',
      'mais uma': 'repetir',
      'outro': 'repetir',
      'outra': 'repetir',
      'o de ontem': 'ontem',
      'como ontem': 'ontem',
      'igual ontem': 'ontem'
    };

    const textoNorm = texto.toLowerCase();
    
    for (const [termo, tipo] of Object.entries(referencias)) {
      if (textoNorm.includes(termo)) {
        return { tipo, termo };
      }
    }

    return null;
  }

  resolverReferencia(sessionId, referencia) {
    const sessao = this.getSession(sessionId);
    
    if (sessao.interacoes.length === 0) {
      return null;
    }

    const ultimaInteracao = sessao.interacoes[sessao.interacoes.length - 1];

    switch (referencia.tipo) {
      case 'ultimo_item':
        return ultimaInteracao.entidades;
      
      case 'repetir':
        return {
          ...ultimaInteracao.entidades,
          _repetido: true
        };
      
      case 'ontem':
        const ontem = new Date();
        ontem.setDate(ontem.getDate() - 1);
        return {
          ...ultimaInteracao.entidades,
          data: { tipo: 'relativa', valor: 'ontem', data: ontem }
        };
      
      default:
        return null;
    }
  }

  getHistorico(sessionId) {
    const sessao = this.getSession(sessionId);
    return sessao.interacoes.map(i => ({
      texto: i.texto,
      intencao: i.intencao,
      entidades: i.entidades,
      timestamp: i.timestamp
    }));
  }

  aguardandoConfirmacao(sessionId, dados = null) {
    const sessao = this.getSession(sessionId);
    
    if (dados !== null) {
      sessao.pendente = {
        tipo: 'confirmacao',
        dados,
        timestamp: Date.now()
      };
      return true;
    }

    return sessao.pendente && sessao.pendente.tipo === 'confirmacao';
  }

  getPendente(sessionId) {
    const sessao = this.getSession(sessionId);
    return sessao.pendente || null;
  }

  limparPendente(sessionId) {
    const sessao = this.getSession(sessionId);
    sessao.pendente = null;
  }

  limparSessao(sessionId) {
    this.sessoes.delete(sessionId);
  }

  limparSessoesExpiradas() {
    const agora = Date.now();
    let limpas = 0;

    for (const [sessionId, sessao] of this.sessoes.entries()) {
      if (agora - sessao.ultimaAtualizacao > this.SESSION_TIMEOUT) {
        this.sessoes.delete(sessionId);
        limpas++;
      }
    }

    if (limpas > 0) {
      console.log(`🧹 ${limpas} sessões expiradas removidas`);
    }
  }

  getEstatisticas() {
    return {
      sessoesAtivas: this.sessoes.size,
      totalInteracoes: Array.from(this.sessoes.values())
        .reduce((sum, s) => sum + s.interacoes.length, 0)
    };
  }
}

module.exports = ContextManager;
