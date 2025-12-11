class EntityExtractor {
  constructor() {
    this.padroes = this.carregarPadroes();
    this.servicoMapeamento = this.carregarMapeamentoServicos();
  }

  carregarMapeamentoServicos() {
    return {
      'ajudante': { categoryId: 'servicos', subcategoryId: 'ajudante', keywords: ['ajudante', 'meu ajudante', 'o ajudante', 'pro ajudante', 'para o ajudante', 'do ajudante', 'auxiliar', 'servente', 'ajudante de obra', 'ajudante geral'] },
      'diarista': { categoryId: 'servicos', subcategoryId: 'diarista', keywords: ['diarista', 'minha diarista', 'a diarista', 'da diarista', 'faxineira', 'faxina', 'empregada', 'domestica', 'moca da limpeza', 'mulher da limpeza', 'senhora da limpeza', 'dia de faxina', 'limpeza da casa', 'limpeza'] },
      'pedreiro': { categoryId: 'servicos', subcategoryId: 'pedreiro', keywords: ['pedreiro', 'meu pedreiro', 'o pedreiro', 'do pedreiro', 'mestre de obra', 'mestre de obras', 'obra', 'construcao', 'reforma'] },
      'eletricista': { categoryId: 'servicos', subcategoryId: 'eletricista', keywords: ['eletricista', 'o eletricista', 'do eletricista', 'eletrica', 'instalacao eletrica', 'servico eletrico', 'problema eletrico'] },
      'encanador': { categoryId: 'servicos', subcategoryId: 'encanador', keywords: ['encanador', 'o encanador', 'do encanador', 'bombeiro hidraulico', 'encanamento', 'vazamento', 'cano', 'conserto de cano', 'problema no cano'] },
      'jardineiro': { categoryId: 'servicos', subcategoryId: 'jardineiro', keywords: ['jardineiro', 'o jardineiro', 'meu jardineiro', 'do jardineiro', 'jardinagem', 'jardim', 'cortar grama', 'podar', 'poda', 'paisagismo', 'grama'] },
      'pintor': { categoryId: 'servicos', subcategoryId: 'pintor', keywords: ['pintor', 'o pintor', 'do pintor', 'pintura', 'pintura de parede', 'pintura residencial', 'pintou a casa', 'pintar'] },
      'marceneiro': { categoryId: 'servicos', subcategoryId: 'marceneiro', keywords: ['marceneiro', 'o marceneiro', 'marcenaria', 'carpinteiro', 'moveis planejados', 'armario', 'movel sob medida'] },
      'tecnico': { categoryId: 'servicos', subcategoryId: 'tecnico', keywords: ['tecnico', 'o tecnico', 'do tecnico', 'tecnico de tv', 'tecnico de ar', 'ar condicionado', 'instalacao ar', 'manutencao ar', 'conserto', 'tecnico de geladeira', 'tecnico de maquina', 'assistencia tecnica'] },
      'motorista': { categoryId: 'servicos', subcategoryId: 'motorista', keywords: ['motorista', 'meu motorista', 'o motorista', 'motorista particular', 'chofer'] },
      'porteiro': { categoryId: 'servicos', subcategoryId: 'porteiro', keywords: ['porteiro', 'o porteiro', 'do porteiro', 'zelador', 'vigia', 'seguranca do predio', 'gorjeta porteiro', 'presente porteiro'] },
      'cuidador': { categoryId: 'servicos', subcategoryId: 'cuidador', keywords: ['cuidador', 'cuidadora', 'minha cuidadora', 'o cuidador', 'cuidador de idoso', 'cuidadora de idoso', 'acompanhante', 'enfermeira', 'enfermeiro', 'home care'] },
      'baba': { categoryId: 'servicos', subcategoryId: 'baba', keywords: ['baba', 'a baba', 'minha baba', 'baba da crianca', 'babysitter'] },
      'passadeira': { categoryId: 'servicos', subcategoryId: 'passadeira', keywords: ['passadeira', 'a passadeira', 'passar roupa', 'engomadeira', 'roupa passada'] },
      'costureira': { categoryId: 'servicos', subcategoryId: 'costureira', keywords: ['costureira', 'a costureira', 'costura', 'bainha', 'ajuste de roupa', 'roupa ajustada', 'servico costura'] },
      'personal': { categoryId: 'servicos', subcategoryId: 'personal', keywords: ['personal', 'meu personal', 'o personal', 'personal trainer', 'treinador', 'treino particular', 'aula personal'] },
      'professor_particular': { categoryId: 'servicos', subcategoryId: 'professor_particular', keywords: ['professor particular', 'aula particular', 'reforco', 'aula de reforco', 'explicador', 'professor'] },
      'piscineiro': { categoryId: 'servicos', subcategoryId: 'piscineiro', keywords: ['piscineiro', 'o piscineiro', 'piscina', 'limpeza piscina', 'manutencao piscina'] },
      'seguranca_particular': { categoryId: 'servicos', subcategoryId: 'seguranca_particular', keywords: ['seguranca particular', 'guarda', 'vigia particular', 'ronda'] },
      'servico_geral': { categoryId: 'servicos', subcategoryId: 'servico_geral', keywords: ['servico geral', 'manutencao geral', 'marido de aluguel', 'faz tudo', 'reparos', 'consertos gerais', 'chamei alguem'] },
      
      // Serviços de streaming e assinatura
      'spotify': { categoryId: 'assinaturas', subcategoryId: 'streaming_musica', keywords: ['spotify', 'spotfy', 'spotifi'] },
      'netflix': { categoryId: 'assinaturas', subcategoryId: 'streaming_video', keywords: ['netflix', 'netfix', 'netflex'] },
      'amazon_prime': { categoryId: 'assinaturas', subcategoryId: 'streaming_video', keywords: ['amazon prime', 'prime video', 'amazon'] },
      'disney': { categoryId: 'assinaturas', subcategoryId: 'streaming_video', keywords: ['disney', 'disney+', 'disney plus'] },
      'hbo': { categoryId: 'assinaturas', subcategoryId: 'streaming_video', keywords: ['hbo', 'hbo max', 'max'] },
      'youtube': { categoryId: 'assinaturas', subcategoryId: 'streaming_video', keywords: ['youtube premium', 'youtube'] },
      'deezer': { categoryId: 'assinaturas', subcategoryId: 'streaming_musica', keywords: ['deezer'] },
      'apple_music': { categoryId: 'assinaturas', subcategoryId: 'streaming_musica', keywords: ['apple music'] },
      'globoplay': { categoryId: 'assinaturas', subcategoryId: 'streaming_video', keywords: ['globoplay', 'globo play'] },
      
      // Apps de delivery e transporte
      'ifood': { categoryId: 'alimentacao', subcategoryId: 'delivery', keywords: ['ifood', 'i food', 'ifoods'] },
      'uber_eats': { categoryId: 'alimentacao', subcategoryId: 'delivery', keywords: ['uber eats', 'ubereats'] },
      'rappi': { categoryId: 'alimentacao', subcategoryId: 'delivery', keywords: ['rappi'] },
      'uber': { categoryId: 'transporte', subcategoryId: 'app_transporte', keywords: ['uber', 'uberx', 'uber black'] },
      '99': { categoryId: 'transporte', subcategoryId: 'app_transporte', keywords: ['99', 'noventa e nove', '99 taxi', '99pop'] },
      'indriver': { categoryId: 'transporte', subcategoryId: 'app_transporte', keywords: ['indriver', 'in driver'] },
      
      // Academia e saúde
      'academia': { categoryId: 'saude', subcategoryId: 'academia', keywords: ['academia', 'mensalidade academia', 'smart fit', 'smartfit', 'bluefit', 'bio ritmo'] },
      'gympass': { categoryId: 'saude', subcategoryId: 'academia', keywords: ['gympass', 'gym pass', 'wellhub'] },
      
      // Benefícios e Receitas (ENTRADAS)
      'vale_alimentacao': { categoryId: 'salario', subcategoryId: 'vale_alimentacao', keywords: ['va', 'vale alimentacao', 'vale alimentação', 'vr', 'vale refeicao', 'vale refeição', 'ticket alimentacao', 'ticket refeicao', 'sodexo', 'alelo alimentacao', 'alelo refeicao'], isReceita: true },
      'vale_transporte': { categoryId: 'salario', subcategoryId: 'vale_transporte', keywords: ['vt', 'vale transporte', 'bilhete unico', 'bilheteunico'], isReceita: true },
      'salario': { categoryId: 'salario', subcategoryId: 'salario', keywords: ['salario', 'salário', 'holerite', 'contracheque', 'pagamento mensal', 'ordenado', 'vencimento', 'trampo', 'trabalho pago'], isReceita: true },
      'plr': { categoryId: 'salario', subcategoryId: 'plr', keywords: ['plr', 'ppr', 'participacao lucros', 'participação lucros', 'participacao resultados', 'participação resultados'], isReceita: true },
      'decimo_terceiro': { categoryId: 'salario', subcategoryId: 'decimo_terceiro', keywords: ['decimo terceiro', 'décimo terceiro', '13o', '13º', 'decimo', 'décimo'], isReceita: true },
      'ferias': { categoryId: 'salario', subcategoryId: 'ferias', keywords: ['ferias', 'férias', 'ferias vendidas', 'férias vendidas', 'abono ferias', 'abono férias'], isReceita: true },
      'bonus': { categoryId: 'salario', subcategoryId: 'bonus', keywords: ['bonus', 'bônus', 'bonificacao', 'bonificação', 'gratificacao', 'gratificação'], isReceita: true },
      'freelance': { categoryId: 'salario', subcategoryId: 'freelance', keywords: ['freelance', 'freela', 'job', 'bico', 'extra', 'trabalho extra', 'servico prestado', 'serviço prestado'], isReceita: true },
      'comissao': { categoryId: 'salario', subcategoryId: 'comissao', keywords: ['comissao', 'comissão', 'comissionamento'], isReceita: true },
      'rendimento': { categoryId: 'investimento', subcategoryId: 'rendimento', keywords: ['rendimento', 'rendimentos', 'juros', 'dividendo', 'dividendos', 'proventos'], isReceita: true },
      'aluguel_recebido': { categoryId: 'investimento', subcategoryId: 'aluguel_recebido', keywords: ['aluguel recebido', 'renda aluguel', 'inquilino pagou'], isReceita: true },
      'pensao': { categoryId: 'salario', subcategoryId: 'pensao', keywords: ['pensao', 'pensão', 'pensao alimenticia', 'pensão alimentícia'], isReceita: true },
      'mesada': { categoryId: 'salario', subcategoryId: 'mesada', keywords: ['mesada', 'semanada'], isReceita: true },
      'auxilio': { categoryId: 'salario', subcategoryId: 'auxilio', keywords: ['auxilio', 'auxílio', 'auxilio moradia', 'auxílio moradia', 'auxilio creche', 'auxílio creche', 'auxilio home office', 'auxílio home office'], isReceita: true },
      'restituicao': { categoryId: 'outros', subcategoryId: 'restituicao', keywords: ['restituicao', 'restituição', 'restituicao ir', 'restituição ir', 'imposto restituido'], isReceita: true },
      'reembolso': { categoryId: 'outros', subcategoryId: 'reembolso', keywords: ['reembolso', 'reembolsado', 'ressarcimento', 'estorno'], isReceita: true },
      'cashback': { categoryId: 'outros', subcategoryId: 'cashback', keywords: ['cashback', 'cash back', 'dinheiro de volta'], isReceita: true },
      'premio': { categoryId: 'outros', subcategoryId: 'premio', keywords: ['premio', 'prêmio', 'premiacao', 'premiação', 'sorteio', 'loteria', 'mega sena', 'rifa'], isReceita: true },
      'presente_recebido': { categoryId: 'outros', subcategoryId: 'presente_recebido', keywords: ['presente', 'presente recebido', 'ganhei presente', 'me deram', 'me deu', 'recebi de presente'], isReceita: true },
      'venda': { categoryId: 'outros', subcategoryId: 'venda', keywords: ['vendi', 'venda', 'vendido', 'vendeu', 'negociei', 'negocio fechado'], isReceita: true },
      'emprestimo_recebido': { categoryId: 'outros', subcategoryId: 'emprestimo_recebido', keywords: ['emprestimo recebido', 'empréstimo recebido', 'me emprestaram', 'pegou emprestado'], isReceita: true }
    };
  }

  carregarPadroes() {
    return {
      valor: [
        /(?:r\$\s*)?(\d{1,3}(?:\.\d{3})*(?:,\d{2})?)/gi,
        /(?:r\$\s*)?(\d+(?:[,.]\d{1,2})?)\s*(?:reais|brl)?/gi,
        /(\d+(?:[,.]\d+)?)\s*(?:reais|conto|pila|real|mango|pratas)/gi
      ],
      data: [
        /(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?/g,
        /(hoje|ontem|anteontem)/gi,
        /(segunda|terca|terça|quarta|quinta|sexta|sabado|sábado|domingo)(?:\s*(?:feira|passad[ao]|que\s+vem))?/gi,
        /(janeiro|fevereiro|marco|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)/gi,
        /(?:dia\s+)?(\d{1,2})/gi,
        /(semana\s+passada|mes\s+passado|mês\s+passado|ano\s+passado)/gi,
        /(essa\s+semana|este\s+mes|esse\s+mes|este\s+mês|esse\s+mês|este\s+ano|esse\s+ano)/gi,
        /(?:ultimos?|últimos?|ultimas?|últimas?)\s+(\d+)\s+(dias?|semanas?|meses?|anos?)/gi
      ],
      categoria: [
        'alimentacao', 'alimentação', 'transporte', 'moradia', 'saude', 'saúde', 'educacao', 'educação', 
        'lazer', 'roupas', 'beleza', 'mercado', 'supermercado',
        'farmacia', 'farmácia', 'combustivel', 'combustível', 'gasolina', 'uber', 'ifood',
        'netflix', 'spotify', 'academia', 'internet', 'telefone',
        'luz', 'agua', 'água', 'gas', 'gás', 'aluguel', 'condominio', 'condomínio',
        'salario', 'salário', 'freelance', 'investimento', 'dividendos',
        'restaurante', 'bar', 'cafe', 'café', 'padaria', 'delivery',
        'ajudante', 'diarista', 'faxineira', 'faxina', 'empregada', 'domestica', 'doméstica',
        'pedreiro', 'eletricista', 'encanador', 'jardineiro', 'pintor', 'marceneiro',
        'tecnico', 'técnico', 'porteiro', 'zelador', 'cuidador', 'cuidadora',
        'baba', 'babá', 'passadeira', 'costureira', 'personal', 'piscineiro', 'motorista',
        'reforma', 'obra', 'conserto', 'reparo', 'manutencao', 'manutenção',
        'gorjeta', 'caixinha', 'multa', 'aposta', 'loteria', 'bet'
      ],
      conta: [
        'cartao', 'cartão', 'credito', 'crédito', 'debito', 'débito', 'dinheiro', 'pix',
        'banco', 'nubank', 'itau', 'itaú', 'bradesco', 'santander', 'caixa',
        'inter', 'c6', 'next', 'picpay', 'mercado\s+pago',
        'conta\s+corrente', 'poupanca', 'poupança', 'carteira', 'especie', 'espécie'
      ],
      periodo: {
        'hoje': () => this.getPeriodo('hoje'),
        'ontem': () => this.getPeriodo('ontem'),
        'semana': () => this.getPeriodo('semana'),
        'mes': () => this.getPeriodo('mes'),
        'ano': () => this.getPeriodo('ano')
      },
      tipo_transacao: {
        despesa: [
          'gastei', 'paguei', 'comprei', 'despesa', 'gasto', 'saida', 'saída', 'debito', 'débito',
          'torrei', 'desembolsei', 'custou', 'ficou', 'saiu', 'foi', 'deu', 'valeu',
          'perdi', 'rasgando', 'gastando', 'pagando', 'cobrou', 'cobraram', 'dei', 'larguei', 'soltei',
          'mandei', 'transferi', 'passei', 'acertei', 'quitei'
        ],
        receita: [
          'recebi', 'ganhei', 'receita', 'ganho', 'entrada', 'credito', 'crédito', 'salario', 'salário',
          'entrou', 'caiu', 'depositaram', 'creditaram', 'chegou', 'rendeu', 'lucrei'
        ]
      },
      id: [
        /(?:id|codigo|código|numero|número)\s*[:#]?\s*(\d+)/gi,
        /cliente\s*[:#]?\s*(\d+)/gi,
        /usuario\s*[:#]?\s*(\d+)/gi,
        /#(\d+)/gi,
        /\b(\d{5,})\b/g
      ],
      pagamentoServico: [
        /(?:paguei|dei|mandei|transferi|passei|acertei|quitei)\s+(?:o|a|pro?|pra?|para?\s+o?|para?\s+a?)?\s*(?:meu|minha|seu|sua)?\s*(\w+)\s+(?:r\$?\s*)?([\d,.]+)/i,
        /(?:paguei|dei|mandei|transferi|passei|acertei|quitei)\s+(?:r\$?\s*)?([\d,.]+)\s+(?:pro?|pra?|para?\s+o?|para?\s+a?)?\s*(?:meu|minha)?\s*(\w+)/i,
        /([\d,.]+)\s*(?:reais?|r\$)?\s+(?:pro?|pra?|para?\s+o?|para?\s+a?)?\s*(?:meu|minha)?\s*(\w+)/i,
        /(?:dei\s+um\s+)?(?:troco|dinheiro|grana)\s+(?:pro?|pra?|para?\s+o?|para?\s+a?)?\s*(?:meu|minha)?\s*(\w+)/i,
        /(?:mandei\s+um?\s+)?pix\s+(?:pro?|pra?|para?\s+o?|para?\s+a?)?\s*(?:meu|minha)?\s*(\w+)/i
      ]
    };
  }

  extrair(texto, tipoIntencao) {
    const entidades = {};

    const servicoDetectado = this.extrairServicoComPrioridade(texto);
    if (servicoDetectado) {
      entidades.servico = servicoDetectado.servico;
      entidades.categoria = servicoDetectado.categoryId;
      entidades.subcategoria = servicoDetectado.subcategoryId;
      entidades.matchConfidence = servicoDetectado.confidence;
      entidades.matchType = 'service_detection';
      
      if (servicoDetectado.isReceita) {
        entidades.tipo_transacao = 'receita';
        console.log(`💰 Serviço de RECEITA detectado: ${servicoDetectado.servico} -> ${servicoDetectado.categoryId}/${servicoDetectado.subcategoryId} (confiança: ${servicoDetectado.confidence}%)`);
      } else {
        console.log(`🎯 Serviço detectado com prioridade: ${servicoDetectado.servico} -> ${servicoDetectado.categoryId}/${servicoDetectado.subcategoryId} (confiança: ${servicoDetectado.confidence}%)`);
      }
    }

    const valor = this.extrairValor(texto);
    if (valor !== null) {
      entidades.valor = valor;
    }

    const data = this.extrairData(texto);
    if (data) {
      entidades.data = data;
    }

    const periodo = this.extrairPeriodo(texto);
    if (periodo) {
      entidades.periodo = periodo;
    }

    if (!servicoDetectado) {
      const categoria = this.extrairCategoria(texto);
      if (categoria) {
        entidades.categoria = categoria;
      }
    }

    if (tipoIntencao === 'transferir') {
      const contasTransferencia = this.extrairContasTransferencia(texto);
      if (contasTransferencia) {
        entidades.conta_origem = contasTransferencia.conta_origem;
        entidades.conta_destino = contasTransferencia.conta_destino;
      }
    } else {
      const conta = this.extrairConta(texto);
      if (conta) {
        entidades.conta = conta;
      }
    }

    const tipoTransacao = this.extrairTipoTransacao(texto);
    if (tipoTransacao) {
      entidades.tipo_transacao = tipoTransacao;
    }

    const descricao = this.extrairDescricao(texto, entidades);
    if (descricao) {
      entidades.descricao = descricao;
    }

    const id = this.extrairId(texto);
    if (id) {
      entidades.id = id;
    }

    console.log(`📦 Entidades extraídas:`, entidades);
    
    return entidades;
  }

  extrairServicoComPrioridade(texto) {
    const textoNorm = texto.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    
    let melhorMatch = null;
    let maiorConfianca = 0;

    for (const [servicoId, config] of Object.entries(this.servicoMapeamento)) {
      for (const keyword of config.keywords) {
        const keywordNorm = keyword.toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
        
        const regex = new RegExp(`\\b${keywordNorm.replace(/\s+/g, '\\s*')}\\b`, 'i');
        
        if (regex.test(textoNorm)) {
          let confianca = 70;
          
          if (keyword.includes(' ')) {
            confianca += 15;
          }
          
          if (config.isReceita) {
            if (/(?:caiu|entrou|recebi|ganhei|chegou|veio|pingou)/i.test(textoNorm)) {
              confianca += 15;
            }
          } else {
            if (/(?:paguei|dei|mandei|transferi|passei|acertei|quitei)/i.test(textoNorm)) {
              confianca += 10;
            }
          }
          
          if (/(?:meu|minha|o\s|a\s)/i.test(textoNorm)) {
            confianca += 5;
          }
          
          if (confianca > maiorConfianca) {
            maiorConfianca = confianca;
            melhorMatch = {
              servico: servicoId,
              categoryId: config.categoryId,
              subcategoryId: config.subcategoryId,
              confidence: Math.min(confianca, 100),
              matchedKeyword: keyword,
              isReceita: config.isReceita || false
            };
          }
        }
      }
    }

    return melhorMatch;
  }

  extrairValor(texto) {
    const textoLimpo = texto.replace(/\s+/g, ' ');
    
    // Primeiro, tentar extrair valores com formato brasileiro (1.234,56 ou 1234,56)
    const padraoMilhares = /(\d{1,3}(?:\.\d{3})+,\d{1,2})/;
    const matchMilhares = textoLimpo.match(padraoMilhares);
    if (matchMilhares) {
      let valorStr = matchMilhares[1].replace(/\./g, '').replace(',', '.');
      const valor = parseFloat(valorStr);
      if (!isNaN(valor) && valor > 0) return valor;
    }
    
    // Valores com vírgula decimal (21,90 ou 1200,50)
    const padraoVirgula = /(\d+,\d{1,2})/;
    const matchVirgula = textoLimpo.match(padraoVirgula);
    if (matchVirgula) {
      let valorStr = matchVirgula[1].replace(',', '.');
      const valor = parseFloat(valorStr);
      if (!isNaN(valor) && valor > 0) return valor;
    }
    
    const padroes = [
      /(?:r\$|R\$)\s*(\d+(?:[,.]\d+)?)/i,
      /(\d+)\s*(?:reais|conto|pila|real|mango|pratas)/i,
      /(?:valor|preco|preço|custou|gastei|paguei|recebi|ganhei|dei|deu|foi|saiu|ficou)\s*(?:de\s*)?(?:r\$\s*)?(\d+(?:[,.]\d+)?)/i,
      /(\d+(?:[,.]\d+)?)\s*(?:em|no|na|de|com|pro?|para?)/i,
      /(?:por|pra|pro)\s+(?:r\$\s*)?(\d+(?:[,.]\d+)?)/i,
      /(?:mandei|transferi|passei|acertei|quitei)\s+(?:r\$\s*)?(\d+(?:[,.]\d+)?)/i,
      /(?:mandei|transferi)\s+(?:um\s+)?pix\s+(?:de\s+)?(?:r\$\s*)?(\d+(?:[,.]\d+)?)/i
    ];

    for (const padrao of padroes) {
      const match = textoLimpo.match(padrao);
      if (match) {
        let valorStr = match[1];
        valorStr = valorStr.replace(/\./g, '').replace(',', '.');
        const valor = parseFloat(valorStr);
        if (!isNaN(valor) && valor > 0) {
          return valor;
        }
      }
    }

    return null;
  }

  extrairData(texto) {
    const hoje = new Date();
    
    if (/\bhoje\b/i.test(texto)) {
      return { tipo: 'relativa', valor: 'hoje', data: hoje };
    }
    
    if (/\bontem\b/i.test(texto)) {
      const ontem = new Date(hoje);
      ontem.setDate(ontem.getDate() - 1);
      return { tipo: 'relativa', valor: 'ontem', data: ontem };
    }
    
    if (/\banteontem\b/i.test(texto)) {
      const anteontem = new Date(hoje);
      anteontem.setDate(anteontem.getDate() - 2);
      return { tipo: 'relativa', valor: 'anteontem', data: anteontem };
    }

    const matchData = texto.match(/(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?/);
    if (matchData) {
      const dia = parseInt(matchData[1]);
      const mes = parseInt(matchData[2]) - 1;
      let ano = matchData[3] ? parseInt(matchData[3]) : hoje.getFullYear();
      if (ano < 100) ano += 2000;
      
      return { 
        tipo: 'absoluta', 
        valor: `${dia}/${mes + 1}/${ano}`,
        data: new Date(ano, mes, dia)
      };
    }

    return null;
  }

  extrairPeriodo(texto) {
    const hoje = new Date();
    
    if (/semana\s+passada/i.test(texto)) {
      const inicio = new Date(hoje);
      inicio.setDate(inicio.getDate() - inicio.getDay() - 7);
      const fim = new Date(inicio);
      fim.setDate(fim.getDate() + 6);
      return { tipo: 'semana_passada', inicio, fim, label: 'Semana passada' };
    }
    
    if (/(?:essa|esta)\s+semana/i.test(texto)) {
      const inicio = new Date(hoje);
      inicio.setDate(inicio.getDate() - inicio.getDay());
      return { tipo: 'semana_atual', inicio, fim: hoje, label: 'Esta semana' };
    }
    
    if (/m[eê]s\s+passado/i.test(texto)) {
      const inicio = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
      const fim = new Date(hoje.getFullYear(), hoje.getMonth(), 0);
      return { tipo: 'mes_passado', inicio, fim, label: 'Mês passado' };
    }
    
    if (/(?:esse|este)\s+m[eê]s/i.test(texto)) {
      const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
      return { tipo: 'mes_atual', inicio, fim: hoje, label: 'Este mês' };
    }

    const matchUltimos = texto.match(/(?:ultimos?|últimos?|ultimas?|últimas?)\s+(\d+)\s+(dias?|semanas?|meses?)/i);
    if (matchUltimos) {
      const quantidade = parseInt(matchUltimos[1]);
      const unidade = matchUltimos[2].toLowerCase();
      const inicio = new Date(hoje);
      
      if (unidade.startsWith('dia')) {
        inicio.setDate(inicio.getDate() - quantidade);
      } else if (unidade.startsWith('semana')) {
        inicio.setDate(inicio.getDate() - (quantidade * 7));
      } else if (unidade.startsWith('mes') || unidade.startsWith('mês')) {
        inicio.setMonth(inicio.getMonth() - quantidade);
      }
      
      return { 
        tipo: 'ultimos', 
        quantidade,
        unidade,
        inicio, 
        fim: hoje, 
        label: `Últimos ${quantidade} ${unidade}` 
      };
    }

    return null;
  }

  extrairCategoria(texto) {
    const textoNorm = texto.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    
    const mapeamento = {
      'alimentacao': ['alimentacao', 'comida', 'refeicao', 'almoco', 'jantar', 'lanche', 'restaurante', 'ifood', 'delivery', 'rango', 'boia', 'marmita', 'quentinha'],
      'transporte': ['transporte', 'uber', 'taxi', 'onibus', 'metro', 'combustivel', 'gasolina', 'etanol', 'cabify', '99', 'corrida', 'passagem'],
      'moradia': ['moradia', 'aluguel', 'condominio', 'iptu', 'energia', 'conta de luz', 'conta de agua', 'conta de gas', 'conta de internet', 'luz', 'agua', 'gas', 'internet', 'wifi'],
      'saude': ['saude', 'farmacia', 'medico', 'hospital', 'remedio', 'medicamento', 'consulta medica', 'exame', 'dentista', 'terapia', 'psicologo'],
      'educacao': ['educacao', 'escola', 'faculdade', 'curso', 'livro', 'mensalidade', 'material escolar', 'aula', 'professor'],
      'lazer': ['lazer', 'diversao', 'cinema', 'show', 'viagem', 'passeio', 'netflix', 'spotify', 'streaming', 'jogo', 'role', 'rolezinho'],
      'mercado': ['mercado', 'supermercado', 'feira', 'acougue', 'padaria', 'hortifruti', 'bodega', 'venda', 'vendinha', 'mercearia'],
      'salario': ['salario', 'pagamento de salario', 'holerite', 'vencimento', 'remuneracao', 'trampo', 'trabalho'],
      'investimento': ['investimento', 'rendimento', 'dividendo', 'juros', 'aplicacao financeira', 'acao', 'fundo', 'cdb', 'tesouro'],
      'cafe': ['cafe', 'cafeteria', 'starbucks', 'padoca'],
      'academia': ['academia', 'treino', 'musculacao', 'gym'],
      'servicos': ['servico', 'ajudante', 'diarista', 'faxineira', 'faxina', 'empregada', 'domestica', 'pedreiro', 'eletricista', 'encanador', 'jardineiro', 'pintor', 'marceneiro', 'tecnico', 'porteiro', 'zelador', 'cuidador', 'cuidadora', 'baba', 'passadeira', 'costureira', 'personal', 'piscineiro', 'motorista', 'reforma', 'obra', 'conserto', 'reparo', 'manutencao'],
      'outros': ['outros', 'geral', 'diversos', 'gorjeta', 'caixinha', 'multa', 'aposta', 'loteria', 'bet']
    };

    for (const [categoria, palavras] of Object.entries(mapeamento)) {
      for (const palavra of palavras) {
        const regex = new RegExp(`\\b${palavra}\\b`, 'i');
        if (regex.test(textoNorm)) {
          return categoria;
        }
      }
    }

    return null;
  }

  extrairConta(texto) {
    const textoNorm = texto.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    
    const contas = {
      'nubank': ['nubank', 'roxinho', 'nu'],
      'itau': ['itau', 'iti'],
      'bradesco': ['bradesco'],
      'santander': ['santander'],
      'caixa': ['caixa', 'cef'],
      'banco_do_brasil': ['banco do brasil', 'bb'],
      'inter': ['banco inter', 'inter banco', 'inter'],
      'c6': ['c6 bank', 'c6'],
      'picpay': ['picpay'],
      'mercado_pago': ['mercado pago', 'mp'],
      'cartao_credito': ['cartao de credito', 'cartao credito', 'credito', 'fatura'],
      'cartao_debito': ['cartao de debito', 'cartao debito', 'debito'],
      'dinheiro': ['dinheiro', 'especie', 'cash', 'mao', 'na mao'],
      'pix': ['via pix', 'pelo pix', 'no pix', 'pix']
    };

    for (const [conta, palavras] of Object.entries(contas)) {
      for (const palavra of palavras) {
        const regex = new RegExp(`\\b${palavra.replace(/\s+/g, '\\s+')}\\b`, 'i');
        if (regex.test(textoNorm)) {
          return conta;
        }
      }
    }

    return null;
  }

  extrairContasTransferencia(texto) {
    const textoNorm = texto.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    
    const padraoTransferencia = /(?:transferir|mover|passar).*?(?:de|da|do)\s+(\w+)\s+(?:para|pra)\s+(\w+)/i;
    const match = textoNorm.match(padraoTransferencia);
    
    if (match) {
      const origem = this.normalizarNomeConta(match[1]);
      const destino = this.normalizarNomeConta(match[2]);
      
      if (origem && destino) {
        return {
          conta_origem: origem,
          conta_destino: destino
        };
      }
    }
    
    return null;
  }

  normalizarNomeConta(nome) {
    const mapeamento = {
      'nubank': 'nubank',
      'nu': 'nubank',
      'roxinho': 'nubank',
      'itau': 'itau',
      'iti': 'itau',
      'bradesco': 'bradesco',
      'santander': 'santander',
      'caixa': 'caixa',
      'cef': 'caixa',
      'inter': 'inter',
      'c6': 'c6',
      'picpay': 'picpay',
      'pix': 'pix',
      'dinheiro': 'dinheiro',
      'cartao': 'cartao',
      'credito': 'cartao_credito',
      'debito': 'cartao_debito',
      'mercado': 'mercado_pago',
      'bb': 'banco_do_brasil'
    };

    const nomeNorm = nome.toLowerCase().trim();
    return mapeamento[nomeNorm] || nomeNorm;
  }

  extrairTipoTransacao(texto) {
    const textoNorm = texto.toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    
    const beneficiosReceita = [
      'va', 'vr', 'vt', 'vale alimentacao', 'vale refeicao', 'vale transporte',
      'vale alimentação', 'vale refeição', 'plr', 'ppr', 'bonus', 'bônus',
      'decimo terceiro', '13o', '13º', 'ferias', 'férias', 'salario', 'salário',
      'holerite', 'pagamento', 'freelance', 'freela', 'job', 'trabalho',
      'comissao', 'comissão', 'rendimento', 'dividendo', 'aluguel recebido',
      'pensao', 'pensão', 'mesada', 'auxilio', 'auxílio', 'beneficio', 'benefício',
      'restituicao', 'restituição', 'reembolso', 'cashback', 'premio', 'prêmio',
      'heranca', 'herança', 'doacao', 'doação', 'presente recebido'
    ];
    
    const receitaKeywords = [
      'recebi', 'ganhei', 'receita', 'ganho', 'entrada', 'credito', 'crédito',
      'entrou', 'caiu', 'depositaram', 'creditaram', 'chegou', 'rendeu', 'lucrei',
      'pingou', 'veio', 'transferiram', 'mandaram pra mim', 'recebi pix',
      'caiu na conta', 'entrou na conta', 'veio o', 'veio a', 'chegou o', 'chegou a'
    ];
    
    const despesaKeywords = [
      'gastei', 'paguei', 'comprei', 'despesa', 'gasto', 'saida', 'saída', 'debito', 'débito',
      'torrei', 'desembolsei', 'custou', 'ficou', 'saiu', 'foi embora', 'deu', 'valeu',
      'perdi', 'cobrou', 'cobraram', 'dei', 'larguei', 'soltei',
      'mandei pix', 'transferi', 'passei', 'acertei', 'quitei', 'paguei pro',
      'paguei pra', 'dei pro', 'dei pra'
    ];

    const contextoDespesaComCaiu = [
      'fatura', 'boleto', 'conta de luz', 'conta de agua', 'conta de gas',
      'conta de internet', 'conta de telefone', 'parcela', 'prestacao',
      'prestação', 'mensalidade', 'anuidade', 'venceu', 'vencimento'
    ];
    
    if (textoNorm.includes('caiu')) {
      for (const contexto of contextoDespesaComCaiu) {
        if (textoNorm.includes(contexto)) {
          console.log(`💸 Contexto de despesa com "caiu": "${contexto}" -> despesa`);
          return 'despesa';
        }
      }
    }

    for (const beneficio of beneficiosReceita) {
      if (textoNorm.includes(beneficio)) {
        console.log(`💰 Benefício/Receita detectado: "${beneficio}" -> receita`);
        return 'receita';
      }
    }

    const frasesReceita = [
      /caiu\s+(?:o\s+|meu\s+|minha\s+)?(?:va|vr|vt|salario|salário|pagamento|beneficio|benefício)/i,
      /(?:va|vr|vt|salario|salário)\s+(?:de\s+)?(?:r\$?\s*)?\d/i,
      /(?:entrou|caiu|chegou|pingou|veio)\s+(?:na\s+)?(?:minha\s+)?conta/i,
      /(?:recebi|ganhei)\s+(?:um\s+|o\s+)?(?:pix|pagamento|salario|salário)/i,
      /(?:depositaram|creditaram|transferiram)\s+(?:pra\s+mim|na\s+minha)/i
    ];
    
    for (const padrao of frasesReceita) {
      if (padrao.test(textoNorm)) {
        console.log(`💰 Padrão de receita detectado: "${padrao}" -> receita`);
        return 'receita';
      }
    }

    for (const keyword of receitaKeywords) {
      if (textoNorm.includes(keyword)) {
        const contextoDespesa = despesaKeywords.some(d => textoNorm.includes(d));
        if (!contextoDespesa) {
          console.log(`💰 Palavra-chave de receita detectada: "${keyword}" -> receita`);
          return 'receita';
        }
      }
    }

    for (const keyword of despesaKeywords) {
      if (textoNorm.includes(keyword)) {
        console.log(`💸 Palavra-chave de despesa detectada: "${keyword}" -> despesa`);
        return 'despesa';
      }
    }

    const servicosDespesa = [
      'netflix', 'spotify', 'amazon', 'disney', 'hbo', 'youtube', 'deezer', 'globoplay',
      'ifood', 'uber', 'rappi', '99', 'indriver', 'cabify',
      'academia', 'gympass', 'smart fit', 'smartfit',
      'luz', 'agua', 'água', 'gas', 'gás', 'internet', 'telefone', 'celular',
      'aluguel', 'condominio', 'condomínio', 'iptu',
      'mercado', 'supermercado', 'farmacia', 'farmácia', 'padaria', 'restaurante',
      'gasolina', 'combustivel', 'combustível', 'estacionamento', 'pedágio', 'pedagio'
    ];
    
    for (const servico of servicosDespesa) {
      if (textoNorm.includes(servico) && /\d/.test(textoNorm)) {
        console.log(`💸 Serviço de despesa detectado: "${servico}" -> despesa`);
        return 'despesa';
      }
    }

    return null;
  }

  extrairDescricao(texto, entidadesJaExtraidas) {
    let descricao = texto;
    
    const palavrasRemover = [
      /(?:r\$\s*)?\d+(?:[,.]\d+)?/g,
      /\b(?:gastei|paguei|comprei|recebi|ganhei|adicionar|registrar|lancar|lançar|dei|deu|foi|saiu|custou|ficou|valeu|mandei|transferi|passei|acertei|quitei)\b/gi,
      /\b(?:reais|conto|real|brl|pila|mango|pratas)\b/gi,
      /\b(?:hoje|ontem|anteontem)\b/gi,
      /\d{1,2}[\/\-]\d{1,2}(?:[\/\-]\d{2,4})?/g
    ];

    for (const padrao of palavrasRemover) {
      descricao = descricao.replace(padrao, '');
    }

    const preposicoes = ['em', 'no', 'na', 'de', 'do', 'da', 'com', 'para', 'pra', 'pro', 'pela', 'pelo', 'ao', 'a', 'o', 'e', 'um', 'uma', 'meu', 'minha', 'seu', 'sua'];
    let partes = descricao.split(/\s+/).filter(p => p.length > 2);
    partes = partes.filter(p => !preposicoes.includes(p.toLowerCase()));

    descricao = partes.join(' ').trim();

    if (descricao.length < 3) {
      return null;
    }

    return descricao.charAt(0).toUpperCase() + descricao.slice(1);
  }

  extrairId(texto) {
    for (const padrao of this.padroes.id) {
      const match = texto.match(padrao);
      if (match) {
        return match[1];
      }
    }
    return null;
  }

  getPeriodo(tipo) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    
    switch (tipo) {
      case 'hoje':
        return { inicio: hoje, fim: new Date() };
      case 'ontem':
        const ontem = new Date(hoje);
        ontem.setDate(ontem.getDate() - 1);
        return { inicio: ontem, fim: hoje };
      case 'semana':
        const inicioSemana = new Date(hoje);
        inicioSemana.setDate(inicioSemana.getDate() - inicioSemana.getDay());
        return { inicio: inicioSemana, fim: new Date() };
      case 'mes':
        const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
        return { inicio: inicioMes, fim: new Date() };
      case 'ano':
        const inicioAno = new Date(hoje.getFullYear(), 0, 1);
        return { inicio: inicioAno, fim: new Date() };
      default:
        return null;
    }
  }
}

module.exports = EntityExtractor;
