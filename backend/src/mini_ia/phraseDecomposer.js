class PhraseDecomposer {
  constructor() {
    this.conectores = ['e', 'também', 'mais', 'além', 'depois', 'aí', 'ai', 'daí', 'dai'];
    this.separadores = [',', ';', ' e depois ', ' também ', ' mais '];
    this.contadores = this.carregarContadores();
  }

  carregarContadores() {
    return {
      'um': 1, 'uma': 1, 'dois': 2, 'duas': 2, 'tres': 3, 'três': 3,
      'quatro': 4, 'cinco': 5, 'seis': 6, 'sete': 7, 'oito': 8,
      'nove': 9, 'dez': 10, 'onze': 11, 'doze': 12
    };
  }

  decompor(texto) {
    const textoNorm = this.normalizar(texto);
    console.log(`📝 Decompositor analisando: "${textoNorm}"`);

    const multiplaTransacao = this.detectarMultiplasTransacoes(textoNorm);
    if (multiplaTransacao) {
      console.log(`🔢 Múltiplas transações detectadas:`, multiplaTransacao);
      return {
        tipo: 'multipla',
        quantidade: multiplaTransacao.quantidade,
        valorUnitario: multiplaTransacao.valorUnitario,
        valorTotal: multiplaTransacao.valorTotal,
        textoOriginal: texto,
        fragmentos: this.gerarFragmentosMultiplos(textoNorm, multiplaTransacao)
      };
    }

    const fragmentos = this.quebrarEmFragmentos(textoNorm);
    
    if (fragmentos.length > 1) {
      console.log(`📦 Frase decomposta em ${fragmentos.length} fragmentos`);
      return {
        tipo: 'composta',
        fragmentos: fragmentos,
        textoOriginal: texto
      };
    }

    return {
      tipo: 'simples',
      fragmentos: [textoNorm],
      textoOriginal: texto
    };
  }

  normalizar(texto) {
    return texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }

  detectarMultiplasTransacoes(texto) {
    const padroes = [
      /(\d+|dois|duas|tres|três|quatro|cinco)\s*(?:x|vezes)\s*(?:de\s*)?(?:r\$?\s*)?(\d+(?:[,.]\d+)?)/i,
      /(?:r\$?\s*)?(\d+(?:[,.]\d+)?)\s*(?:cada|por\s+pessoa|por\s+cabeca|por\s+cabeça)/i,
      /(?:paguei|dei|mandei)\s+(?:para\s+)?(\d+|dois|duas|tres|três)\s+(?:caras?|pessoas?|manos?)/i,
      /(\d+|dois|duas|tres|três)\s+(?:caras?|pessoas?|prestadores?)\s+.*?(?:r\$?\s*)?(\d+(?:[,.]\d+)?)\s*(?:cada|por)/i,
      /(?:uns?|aproximadamente|mais\s+ou\s+menos)\s*(?:r\$?\s*)?(\d+(?:[,.]\d+)?)\s+(?:cada|pra\s+cada|por)/i
    ];

    for (const padrao of padroes) {
      const match = texto.match(padrao);
      if (match) {
        return this.extrairDadosMultiplos(texto, match);
      }
    }

    const contadorMatch = texto.match(/(\d+|dois|duas|tres|três|quatro|cinco)\s+(?:caras?|pessoas?|vezes|prestadores?|pagamentos?)/i);
    const valorMatch = texto.match(/(?:r\$?\s*)?(\d+(?:[,.]\d+)?)\s*(?:reais?|conto|cada)?/i);
    
    if (contadorMatch && valorMatch) {
      const quantidade = this.parseContador(contadorMatch[1]);
      const valor = this.parseValor(valorMatch[1]);
      
      if (quantidade > 1 && valor > 0) {
        const temCada = /cada|por\s+pessoa|por\s+cabeca/i.test(texto);
        return {
          quantidade,
          valorUnitario: valor,
          valorTotal: temCada ? valor * quantidade : valor,
          aproximado: /uns?|aproximadamente|mais\s+ou\s+menos|acho\s+que/i.test(texto)
        };
      }
    }

    return null;
  }

  extrairDadosMultiplos(texto, match) {
    let quantidade = 1;
    let valorUnitario = 0;

    for (const grupo of match.slice(1)) {
      if (!grupo) continue;
      
      const num = this.parseContador(grupo);
      if (num > 1 && num < 100) {
        quantidade = num;
      } else {
        const val = this.parseValor(grupo);
        if (val > 0) valorUnitario = val;
      }
    }

    const temCada = /cada|por\s+pessoa|por\s+cabeca/i.test(texto);
    const aproximado = /uns?|aproximadamente|mais\s+ou\s+menos|acho\s+que/i.test(texto);

    return {
      quantidade,
      valorUnitario,
      valorTotal: temCada ? valorUnitario * quantidade : valorUnitario,
      aproximado
    };
  }

  parseContador(str) {
    if (!str) return 1;
    const num = parseInt(str);
    if (!isNaN(num)) return num;
    return this.contadores[str.toLowerCase()] || 1;
  }

  parseValor(str) {
    if (!str) return 0;
    const valorStr = str.replace(/\./g, '').replace(',', '.');
    return parseFloat(valorStr) || 0;
  }

  quebrarEmFragmentos(texto) {
    let fragmentos = [texto];

    for (const sep of this.separadores) {
      const novosFragmentos = [];
      for (const frag of fragmentos) {
        const partes = frag.split(sep).filter(p => p.trim().length > 3);
        novosFragmentos.push(...partes);
      }
      fragmentos = novosFragmentos;
    }

    fragmentos = fragmentos
      .map(f => f.trim())
      .filter(f => f.length > 5)
      .filter(f => this.temConteudoRelevante(f));

    return fragmentos.length > 0 ? fragmentos : [texto];
  }

  temConteudoRelevante(texto) {
    const palavrasRelevantes = [
      'gastei', 'paguei', 'comprei', 'recebi', 'ganhei', 'dei', 'mandei',
      'reais', 'conto', 'pila', 'r$', 'valor', 'preco',
      'ajudante', 'diarista', 'pedreiro', 'mercado', 'uber', 'ifood',
      'saldo', 'quanto', 'total', 'relatorio'
    ];

    const textoNorm = texto.toLowerCase();
    return palavrasRelevantes.some(p => textoNorm.includes(p)) || /\d+/.test(texto);
  }

  gerarFragmentosMultiplos(texto, dadosMultiplos) {
    const fragmentos = [];
    const textoBase = texto
      .replace(/(\d+|dois|duas|tres|três)\s*(caras?|pessoas?|vezes)/gi, '')
      .replace(/cada/gi, '')
      .trim();

    for (let i = 0; i < dadosMultiplos.quantidade; i++) {
      fragmentos.push({
        texto: textoBase,
        valor: dadosMultiplos.valorUnitario,
        indice: i + 1,
        aproximado: dadosMultiplos.aproximado
      });
    }

    return fragmentos;
  }

  reconstruirComContexto(fragmentos, contexto) {
    return fragmentos.map(frag => {
      const fragProcessado = { ...frag };

      if (!fragProcessado.categoria && contexto.ultimaCategoria) {
        fragProcessado.categoriaSugerida = contexto.ultimaCategoria;
        fragProcessado.fonteCategoria = 'contexto';
      }

      if (!fragProcessado.conta && contexto.ultimaConta) {
        fragProcessado.contaSugerida = contexto.ultimaConta;
        fragProcessado.fonteConta = 'contexto';
      }

      return fragProcessado;
    });
  }
}

module.exports = PhraseDecomposer;
