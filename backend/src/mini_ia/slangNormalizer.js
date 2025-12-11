class SlangNormalizer {
  constructor() {
    this.girias = this.carregarGirias();
    this.ruidos = this.carregarRuidos();
    this.abreviacoes = this.carregarAbreviacoes();
    this.expressoes = this.carregarExpressoes();
  }

  carregarGirias() {
    return {
      'torrei': 'gastei',
      'torrando': 'gastando',
      'rasgando': 'gastando',
      'rasgou': 'gastou',
      'conto': 'reais',
      'contos': 'reais',
      'pila': 'reais',
      'pilas': 'reais',
      'mango': 'reais',
      'mangos': 'reais',
      'pratas': 'reais',
      'pau': 'reais',
      'paus': 'reais',
      'dindim': 'dinheiro',
      'grana': 'dinheiro',
      'bufunfa': 'dinheiro',
      'tutu': 'dinheiro',
      'dim': 'dinheiro',
      'trocado': 'dinheiro',
      'trampo': 'trabalho',
      'trampar': 'trabalhar',
      'trampei': 'trabalhei',
      'rango': 'comida',
      'boia': 'comida',
      'role': 'passeio',
      'rolezinho': 'passeio',
      'rolê': 'passeio',
      'role': 'passeio',
      'padoca': 'padaria',
      'bodega': 'mercado',
      'venda': 'mercado',
      'vendinha': 'mercado',
      'uber': 'transporte',
      '99': 'transporte',
      'cabify': 'transporte',
      'roxinho': 'nubank',
      'nu': 'nubank',
      'laranjinha': 'inter',
      'iti': 'itau',
      'moca': 'pessoa',
      'moça': 'pessoa',
      'mano': 'pessoa',
      'cara': 'pessoa',
      'maluco': 'pessoa',
      'tiozinho': 'pessoa',
      'tiozão': 'pessoa',
      'dona': 'pessoa'
    };
  }

  carregarRuidos() {
    return [
      'mano', 'cara', 'tipo', 'assim', 'sabe', 'entende', 'tlgd', 'tlg',
      'ne', 'né', 'viu', 'ta', 'tá', 'ai', 'aí', 'la', 'lá', 'po', 'pô',
      'ue', 'uê', 'uai', 'oxe', 'oxente', 'eita', 'xiii', 'nossa', 'caramba',
      'puts', 'putz', 'meu', 'velho', 'brother', 'bro', 'meu deus',
      'haha', 'hehe', 'kkkk', 'kkk', 'kk', 'rsrs', 'rs', 'lol',
      'aham', 'uhum', 'hmm', 'hm', 'ah', 'oh', 'ih', 'opa', 'ops',
      'blz', 'show', 'top', 'massa', 'dahora', 'irado', 'sinistro',
      'entao', 'então', 'pois', 'bom', 'bem', 'olha', 'olha so',
      'tipo assim', 'sei la', 'sei lá', 'acho que', 'parece que'
    ];
  }

  carregarAbreviacoes() {
    return {
      'vc': 'voce',
      'tb': 'tambem',
      'tbm': 'tambem',
      'pq': 'porque',
      'q': 'que',
      'td': 'tudo',
      'hj': 'hoje',
      'hr': 'hora',
      'hrs': 'horas',
      'min': 'minutos',
      'seg': 'segundos',
      'msg': 'mensagem',
      'mt': 'muito',
      'mto': 'muito',
      'qnd': 'quando',
      'cmg': 'comigo',
      'ctg': 'contigo',
      'pra': 'para',
      'pro': 'para o',
      'pros': 'para os',
      'pras': 'para as',
      'num': 'em um',
      'numa': 'em uma',
      'nesse': 'em esse',
      'nessa': 'em essa',
      'desse': 'de esse',
      'dessa': 'de essa',
      'obg': 'obrigado',
      'vlw': 'valeu',
      'tmj': 'estamos juntos',
      'flw': 'falou',
      'abs': 'abracos',
      'bjs': 'beijos',
      'fds': 'fim de semana',
      'ctz': 'certeza',
      'ngm': 'ninguem',
      'qlqr': 'qualquer',
      'msm': 'mesmo'
    };
  }

  carregarExpressoes() {
    return {
      'mais ou menos': { tipo: 'aproximacao', valor: true },
      'por ai': { tipo: 'aproximacao', valor: true },
      'por aí': { tipo: 'aproximacao', valor: true },
      'uns': { tipo: 'aproximacao', valor: true },
      'umas': { tipo: 'aproximacao', valor: true },
      'aproximadamente': { tipo: 'aproximacao', valor: true },
      'cerca de': { tipo: 'aproximacao', valor: true },
      'em torno de': { tipo: 'aproximacao', valor: true },
      'acho que': { tipo: 'incerteza', valor: true },
      'parece que': { tipo: 'incerteza', valor: true },
      'deve ter sido': { tipo: 'incerteza', valor: true },
      'deve ser': { tipo: 'incerteza', valor: true },
      'nao lembro': { tipo: 'incerteza', valor: true },
      'não lembro': { tipo: 'incerteza', valor: true },
      'sei la': { tipo: 'incerteza', valor: true },
      'sei lá': { tipo: 'incerteza', valor: true },
      'coloca ai': { tipo: 'comando', valor: 'registrar' },
      'coloca aí': { tipo: 'comando', valor: 'registrar' },
      'bota ai': { tipo: 'comando', valor: 'registrar' },
      'bota aí': { tipo: 'comando', valor: 'registrar' },
      'anota ai': { tipo: 'comando', valor: 'registrar' },
      'anota aí': { tipo: 'comando', valor: 'registrar' },
      'registra ai': { tipo: 'comando', valor: 'registrar' },
      'registra aí': { tipo: 'comando', valor: 'registrar' },
      'lanca ai': { tipo: 'comando', valor: 'registrar' },
      'lança aí': { tipo: 'comando', valor: 'registrar' }
    };
  }

  normalizar(texto) {
    let resultado = texto.toLowerCase();
    const metadados = {
      aproximacao: false,
      incerteza: false,
      comandoDetectado: null,
      giriasEncontradas: [],
      ruidosRemovidos: []
    };

    resultado = this.normalizarUnicode(resultado);

    for (const [expressao, info] of Object.entries(this.expressoes)) {
      if (resultado.includes(expressao)) {
        if (info.tipo === 'aproximacao') metadados.aproximacao = true;
        if (info.tipo === 'incerteza') metadados.incerteza = true;
        if (info.tipo === 'comando') metadados.comandoDetectado = info.valor;
      }
    }

    for (const [abrev, expandido] of Object.entries(this.abreviacoes)) {
      const regex = new RegExp(`\\b${abrev}\\b`, 'gi');
      resultado = resultado.replace(regex, expandido);
    }

    for (const [giria, significado] of Object.entries(this.girias)) {
      const regex = new RegExp(`\\b${giria}\\b`, 'gi');
      if (regex.test(resultado)) {
        metadados.giriasEncontradas.push({ giria, significado });
        if (!['pessoa', 'transporte'].includes(significado)) {
          resultado = resultado.replace(regex, significado);
        }
      }
    }

    resultado = this.removerRuidos(resultado, metadados);

    resultado = this.limparTexto(resultado);

    console.log(`🧹 Normalizador: "${texto}" → "${resultado}"`);
    if (metadados.giriasEncontradas.length > 0) {
      console.log(`   Gírias encontradas:`, metadados.giriasEncontradas);
    }
    if (metadados.aproximacao) {
      console.log(`   ⚠️ Valor aproximado detectado`);
    }

    return {
      textoNormalizado: resultado,
      textoOriginal: texto,
      metadados
    };
  }

  normalizarUnicode(texto) {
    return texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  removerRuidos(texto, metadados) {
    let resultado = texto;

    for (const ruido of this.ruidos) {
      const regex = new RegExp(`\\b${ruido}\\b[,.]?\\s*`, 'gi');
      if (regex.test(resultado)) {
        metadados.ruidosRemovidos.push(ruido);
        resultado = resultado.replace(regex, ' ');
      }
    }

    return resultado;
  }

  limparTexto(texto) {
    return texto
      .replace(/\s+/g, ' ')
      .replace(/\s*,\s*/g, ', ')
      .replace(/\s*\.\s*/g, '. ')
      .replace(/^[\s,.\-]+/, '')
      .replace(/[\s,.\-]+$/, '')
      .trim();
  }

  isAproximado(texto) {
    const termos = ['uns', 'umas', 'aproximadamente', 'mais ou menos', 'por ai', 'por aí', 'cerca de', 'em torno de', 'acho que', 'deve ter sido', 'deve ser'];
    const textoNorm = texto.toLowerCase();
    return termos.some(t => textoNorm.includes(t));
  }

  detectarTomConversa(texto) {
    const textoNorm = texto.toLowerCase();
    
    if (/\?/.test(texto)) return 'pergunta';
    if (/!{2,}/.test(texto)) return 'enfatico';
    if (/obrigad|valeu|vlw|tmj|brigado/i.test(textoNorm)) return 'agradecimento';
    if (/oi|ola|bom dia|boa tarde|boa noite|eai|e ai/i.test(textoNorm)) return 'saudacao';
    if (/desculp|perdao|perdão|foi mal|sorry/i.test(textoNorm)) return 'desculpa';
    
    return 'neutro';
  }
}

module.exports = SlangNormalizer;
