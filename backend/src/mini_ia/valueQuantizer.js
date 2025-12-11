class ValueQuantizer {
  constructor() {
    this.LIMITE_CONFIRMACAO = 500;
    this.padroesAproximacao = this.carregarPadroesAproximacao();
    this.modificadores = this.carregarModificadores();
  }

  carregarPadroesAproximacao() {
    return [
      { regex: /uns?\s*(?:r\$?\s*)?(\d+(?:[,.]\d+)?)/i, tipo: 'aproximado' },
      { regex: /umas?\s*(?:r\$?\s*)?(\d+(?:[,.]\d+)?)/i, tipo: 'aproximado' },
      { regex: /(?:mais\s+ou\s+menos|aproximadamente|cerca\s+de|em\s+torno\s+de|por\s+volta\s+de)\s*(?:r\$?\s*)?(\d+(?:[,.]\d+)?)/i, tipo: 'aproximado' },
      { regex: /(?:acho\s+que|deve\s+ter\s+sido|deve\s+ser|parece\s+que\s+foi)\s*(?:r\$?\s*)?(\d+(?:[,.]\d+)?)/i, tipo: 'incerto' },
      { regex: /(?:nao\s+lembro|não\s+lembro)\s+(?:se\s+foi|o\s+valor|quanto)/i, tipo: 'desconhecido' },
      { regex: /(?:por\s+ai|por\s+aí)\s*(?:de\s*)?(?:r\$?\s*)?(\d+(?:[,.]\d+)?)?/i, tipo: 'aproximado' },
      { regex: /(\d+(?:[,.]\d+)?)\s*(?:e\s+(?:pouco|pouquinho|quebrado|troco))/i, tipo: 'arredondado_baixo' },
      { regex: /quase\s*(?:r\$?\s*)?(\d+(?:[,.]\d+)?)/i, tipo: 'arredondado_alto' }
    ];
  }

  carregarModificadores() {
    return {
      'cada': { tipo: 'unitario', multiplicador: null },
      'por pessoa': { tipo: 'unitario', multiplicador: null },
      'por cabeca': { tipo: 'unitario', multiplicador: null },
      'por cabeça': { tipo: 'unitario', multiplicador: null },
      'no total': { tipo: 'total', multiplicador: 1 },
      'ao todo': { tipo: 'total', multiplicador: 1 },
      'tudo': { tipo: 'total', multiplicador: 1 },
      'dobro': { tipo: 'multiplicador', multiplicador: 2 },
      'triplo': { tipo: 'multiplicador', multiplicador: 3 },
      'metade': { tipo: 'multiplicador', multiplicador: 0.5 }
    };
  }

  quantizar(texto, valorExtraido = null) {
    const resultado = {
      valor: valorExtraido,
      valorOriginal: valorExtraido,
      precisao: 'exato',
      confianca: 100,
      confirmacaoRecomendada: false,
      tipoValor: 'total',
      detalhes: {}
    };

    if (valorExtraido === null) {
      resultado.precisao = 'desconhecido';
      resultado.confianca = 0;
      resultado.confirmacaoRecomendada = true;
      return resultado;
    }

    for (const padrao of this.padroesAproximacao) {
      if (padrao.regex.test(texto)) {
        resultado.precisao = padrao.tipo;
        
        switch (padrao.tipo) {
          case 'aproximado':
            resultado.confianca = 70;
            break;
          case 'incerto':
            resultado.confianca = 50;
            break;
          case 'desconhecido':
            resultado.confianca = 20;
            break;
          case 'arredondado_baixo':
            resultado.confianca = 80;
            resultado.valor = Math.floor(valorExtraido / 10) * 10;
            break;
          case 'arredondado_alto':
            resultado.confianca = 80;
            resultado.valor = Math.ceil(valorExtraido / 10) * 10;
            break;
        }
        break;
      }
    }

    const textoNorm = texto.toLowerCase();
    for (const [termo, info] of Object.entries(this.modificadores)) {
      if (textoNorm.includes(termo)) {
        resultado.tipoValor = info.tipo;
        resultado.detalhes.modificador = termo;
        
        if (info.multiplicador !== null && info.tipo === 'multiplicador') {
          resultado.valor = valorExtraido * info.multiplicador;
          resultado.detalhes.multiplicadorAplicado = info.multiplicador;
        }
        break;
      }
    }

    if (resultado.precisao !== 'exato' && resultado.valor > this.LIMITE_CONFIRMACAO) {
      resultado.confirmacaoRecomendada = true;
      resultado.detalhes.motivoConfirmacao = `Valor aproximado acima de R$ ${this.LIMITE_CONFIRMACAO}`;
    }

    if (resultado.confianca < 70) {
      resultado.confirmacaoRecomendada = true;
      resultado.detalhes.motivoConfirmacao = resultado.detalhes.motivoConfirmacao || 
        `Confiança baixa (${resultado.confianca}%)`;
    }

    console.log(`💰 Quantizador: ${valorExtraido} → ${resultado.valor} (${resultado.precisao}, ${resultado.confianca}% confiança)`);

    return resultado;
  }

  calcularValorTotal(valorUnitario, quantidade, texto) {
    const resultado = {
      valorUnitario,
      quantidade,
      valorTotal: valorUnitario * quantidade,
      tipoCalculo: 'unitario_x_quantidade',
      confirmacaoRecomendada: false
    };

    const textoNorm = texto.toLowerCase();
    
    if (/no\s+total|ao\s+todo|tudo\s+junto/i.test(textoNorm)) {
      resultado.valorTotal = valorUnitario;
      resultado.valorUnitario = valorUnitario / quantidade;
      resultado.tipoCalculo = 'total_dividido';
    }

    const quantizado = this.quantizar(texto, resultado.valorTotal);
    resultado.confirmacaoRecomendada = quantizado.confirmacaoRecomendada;
    resultado.precisao = quantizado.precisao;
    resultado.confianca = quantizado.confianca;

    return resultado;
  }

  sugerirArredondamento(valor) {
    if (valor < 10) return valor;
    if (valor < 100) return Math.round(valor / 5) * 5;
    if (valor < 1000) return Math.round(valor / 10) * 10;
    return Math.round(valor / 50) * 50;
  }

  formatarValor(valor, precisao = 'exato') {
    const valorFormatado = valor.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });

    switch (precisao) {
      case 'aproximado':
        return `aproximadamente ${valorFormatado}`;
      case 'incerto':
        return `por volta de ${valorFormatado}`;
      case 'arredondado_baixo':
        return `${valorFormatado} e pouco`;
      case 'arredondado_alto':
        return `quase ${valorFormatado}`;
      default:
        return valorFormatado;
    }
  }

  gerarResumoMultiplo(transacoes) {
    const total = transacoes.reduce((sum, t) => sum + (t.valor || 0), 0);
    const quantidade = transacoes.length;
    const valorMedio = total / quantidade;

    return {
      quantidade,
      valorTotal: total,
      valorMedio,
      resumo: `${quantidade} transações totalizando ${this.formatarValor(total)}`
    };
  }
}

module.exports = ValueQuantizer;
