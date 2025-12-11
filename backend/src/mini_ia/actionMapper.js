class ActionMapper {
  constructor() {
    this.mapeamentos = this.carregarMapeamentos();
  }

  carregarMapeamentos() {
    return {
      adicionar_transacao: {
        acao: 'adicionar_transacao',
        parametrosRequeridos: [],
        parametrosOpcionais: ['valor', 'categoria', 'subcategoria', 'descricao', 'data', 'tipo_transacao', 'conta', 'servico']
      },
      consultar_saldo: {
        acao: 'consultar_saldo',
        parametrosRequeridos: [],
        parametrosOpcionais: ['conta']
      },
      consultar_gastos: {
        acao: 'consultar_gastos',
        parametrosRequeridos: [],
        parametrosOpcionais: ['periodo', 'categoria', 'conta', 'data']
      },
      consultar_receitas: {
        acao: 'consultar_receitas',
        parametrosRequeridos: [],
        parametrosOpcionais: ['periodo', 'categoria', 'conta', 'data']
      },
      listar_transacoes: {
        acao: 'listar_transacoes',
        parametrosRequeridos: [],
        parametrosOpcionais: ['periodo', 'categoria', 'tipo_transacao', 'limite']
      },
      consultar_cliente: {
        acao: 'consultar_cliente',
        parametrosRequeridos: [],
        parametrosOpcionais: ['id']
      },
      criar_categoria: {
        acao: 'criar_categoria',
        parametrosRequeridos: ['nome'],
        parametrosOpcionais: ['cor', 'icone']
      },
      relatorio: {
        acao: 'gerar_relatorio',
        parametrosRequeridos: [],
        parametrosOpcionais: ['periodo', 'tipo', 'formato']
      },
      ajuda: {
        acao: 'mostrar_ajuda',
        parametrosRequeridos: [],
        parametrosOpcionais: ['topico']
      },
      saudacao: {
        acao: 'saudacao',
        parametrosRequeridos: [],
        parametrosOpcionais: []
      },
      transferir: {
        acao: 'transferir',
        parametrosRequeridos: ['valor'],
        parametrosOpcionais: ['conta_origem', 'conta_destino']
      },
      editar_transacao: {
        acao: 'editar_transacao',
        parametrosRequeridos: ['id'],
        parametrosOpcionais: ['valor', 'categoria', 'descricao', 'data']
      },
      excluir_transacao: {
        acao: 'excluir_transacao',
        parametrosRequeridos: ['id'],
        parametrosOpcionais: []
      },
      definir_meta: {
        acao: 'definir_meta',
        parametrosRequeridos: [],
        parametrosOpcionais: ['valor', 'categoria', 'periodo']
      },
      lembrete: {
        acao: 'criar_lembrete',
        parametrosRequeridos: [],
        parametrosOpcionais: ['data', 'descricao', 'valor']
      }
    };
  }

  mapear(intencao, entidades) {
    if (!intencao || !intencao.tipo) {
      return {
        acao: 'erro_interpretacao',
        parametros: {
          mensagem: 'Intenção não identificada'
        }
      };
    }

    const mapeamento = this.mapeamentos[intencao.tipo];
    
    if (!mapeamento) {
      return {
        acao: 'erro_interpretacao',
        parametros: {
          mensagem: `Ação '${intencao.tipo}' não mapeada`
        }
      };
    }

    const parametros = this.construirParametros(mapeamento, entidades, intencao);

    const validacao = this.validarParametros(mapeamento, parametros);
    if (!validacao.valido) {
      return {
        acao: mapeamento.acao,
        parametros: parametros,
        requer_input: validacao.camposFaltantes,
        mensagem: `Por favor, informe: ${validacao.camposFaltantes.join(', ')}`
      };
    }

    return {
      acao: mapeamento.acao,
      parametros: parametros,
      confianca: intencao.confianca,
      _meta: {
        intencao_original: intencao.tipo,
        timestamp: new Date().toISOString(),
        matchType: entidades.matchType || 'pattern_matching',
        matchConfidence: entidades.matchConfidence || null
      }
    };
  }

  construirParametros(mapeamento, entidades, intencao) {
    const parametros = {};
    
    const todosParametros = [...mapeamento.parametrosRequeridos, ...mapeamento.parametrosOpcionais];
    
    for (const param of todosParametros) {
      if (entidades[param] !== undefined && entidades[param] !== null) {
        if (param === 'data' && typeof entidades[param] === 'object') {
          parametros[param] = entidades[param].data || entidades[param];
        } else if (param === 'periodo' && typeof entidades[param] === 'object') {
          parametros[param] = {
            inicio: entidades[param].inicio,
            fim: entidades[param].fim,
            label: entidades[param].label
          };
        } else {
          parametros[param] = entidades[param];
        }
      }
    }

    if (entidades.servico && !parametros.categoria) {
      parametros.categoria = 'servicos';
      parametros.subcategoria = entidades.servico;
    }

    if (intencao.tipo === 'adicionar_transacao' && !parametros.tipo_transacao) {
      const tipoDetectado = this.detectarTipoTransacao(intencao.palavrasChave || []);
      if (tipoDetectado) {
        parametros.tipo_transacao = tipoDetectado;
      }
    }

    return parametros;
  }

  detectarTipoTransacao(palavrasChave) {
    const despesas = ['gastei', 'paguei', 'comprei', 'dei', 'mandei', 'transferi', 'passei', 'acertei', 'quitei'];
    const receitas = ['recebi', 'ganhei', 'entrou', 'caiu'];

    for (const palavra of palavrasChave) {
      if (despesas.includes(palavra.toLowerCase())) {
        return 'despesa';
      }
      if (receitas.includes(palavra.toLowerCase())) {
        return 'receita';
      }
    }

    return null;
  }

  validarParametros(mapeamento, parametros) {
    const camposFaltantes = [];
    
    for (const campo of mapeamento.parametrosRequeridos) {
      if (parametros[campo] === undefined || parametros[campo] === null) {
        camposFaltantes.push(campo);
      }
    }

    return {
      valido: camposFaltantes.length === 0,
      camposFaltantes
    };
  }
}

module.exports = ActionMapper;
