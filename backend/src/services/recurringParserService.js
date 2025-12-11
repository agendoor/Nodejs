const dataLayer = require('./dataLayer');
const recurringTransactionService = require('./recurringTransactionService');

class RecurringParserService {
  parseRecurringCommand(text) {
    const lowerText = text.toLowerCase().trim();
    
    const isRecurring = this.detectRecurringIntent(lowerText);
    if (!isRecurring) {
      return null;
    }

    const result = {
      isRecurring: true,
      descricao: null,
      valor: null,
      diaDoMes: null,
      isVariavel: false,
      notificarAntes: true,
      diasNotificacao: 2,
      missingFields: []
    };

    result.descricao = this.extractDescription(lowerText);
    result.valor = this.extractValue(lowerText);
    result.diaDoMes = this.extractDay(lowerText);
    result.isVariavel = this.detectVariable(lowerText);
    
    const notificacao = this.extractNotificationDays(lowerText);
    if (notificacao) {
      result.notificarAntes = true;
      result.diasNotificacao = notificacao;
    }

    if (!result.descricao) result.missingFields.push('descricao');
    if (!result.diaDoMes) result.missingFields.push('diaDoMes');
    if (!result.valor && !result.isVariavel) result.missingFields.push('valor');

    return result;
  }

  detectRecurringIntent(text) {
    const keywords = [
      'cadastrar conta',
      'cadastra conta',
      'conta fixa',
      'despesa fixa',
      'todo mes',
      'todo mês',
      'mensal',
      'recorrente',
      'nova conta fixa',
      'criar conta',
      'adicionar conta',
      'registrar conta fixa',
      'cadastrar despesa fixa'
    ];
    
    // Verifica palavras-chave simples
    if (keywords.some(keyword => text.includes(keyword))) {
      return true;
    }
    
    // Verifica padrão "todo dia X" que indica recorrência mensal
    const todoDiaPattern = /todo\s+dia\s+\d{1,2}/i;
    if (todoDiaPattern.test(text)) {
      return true;
    }
    
    // Verifica padrão "dia X de cada mês" ou "todo dia X"
    const cadaMesPattern = /dia\s+\d{1,2}\s+(de\s+)?cada\s+m[eê]s/i;
    if (cadaMesPattern.test(text)) {
      return true;
    }
    
    return false;
  }

  extractDescription(text) {
    const patterns = [
      /(?:conta|despesa|gasto)\s+(?:fixa\s+)?(?:de\s+)?(.+?)(?:\s+de?\s*r?\$?\s*\d|todo|vence|dia\s+\d|\d+\s*reais|$)/i,
      /cadastrar?\s+(?:conta|despesa)?\s*(?:fixa)?\s*(?:de\s+)?(.+?)(?:\s+de?\s*r?\$?\s*\d|todo|vence|dia\s+\d|\d+\s*reais|$)/i,
      /(?:minha?|meu)\s+(.+?)(?:\s+de?\s*r?\$?\s*\d|todo|vence|dia\s+\d|\d+\s*reais|que\s+vence|$)/i
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        let desc = match[1].trim();
        desc = desc.replace(/\s+(fixa|mensal|recorrente|todo|vence|dia).*$/i, '').trim();
        desc = desc.replace(/^(de|do|da)\s+/i, '').trim();
        if (desc.length >= 2 && desc.length <= 50) {
          return this.capitalizeFirst(desc);
        }
      }
    }

    const knownExpenses = [
      { keywords: ['aluguel'], name: 'Aluguel' },
      { keywords: ['energia', 'luz', 'eletrica', 'elétrica'], name: 'Energia Elétrica' },
      { keywords: ['agua', 'água'], name: 'Água' },
      { keywords: ['internet', 'wifi'], name: 'Internet' },
      { keywords: ['celular', 'telefone'], name: 'Celular' },
      { keywords: ['netflix', 'streaming', 'disney', 'hbo', 'amazon prime'], name: 'Streaming' },
      { keywords: ['academia', 'gym'], name: 'Academia' },
      { keywords: ['seguro'], name: 'Seguro' },
      { keywords: ['condominio', 'condomínio'], name: 'Condomínio' },
      { keywords: ['iptu'], name: 'IPTU' },
      { keywords: ['ipva'], name: 'IPVA' },
      { keywords: ['plano de saude', 'plano de saúde', 'convênio', 'convenio'], name: 'Plano de Saúde' }
    ];

    for (const expense of knownExpenses) {
      if (expense.keywords.some(kw => text.includes(kw))) {
        return expense.name;
      }
    }

    return null;
  }

  extractValue(text) {
    // Função auxiliar para parsear valor brasileiro
    const parseValorBR = (rawValue) => {
      // Detecta o formato brasileiro:
      // - Se tem vírgula = decimal brasileiro, pontos são milhares (1.300,50 ou 1.234.567,89)
      // - Se tem múltiplos pontos = milhares brasileiros (1.234.567)
      // - Se tem um ponto seguido de 3 dígitos = milhar brasileiro (1.300)
      // - Senão = número puro ou decimal
      
      const dotCount = (rawValue.match(/\./g) || []).length;
      const hasComma = rawValue.includes(',');
      
      if (hasComma) {
        rawValue = rawValue.replace(/\./g, '').replace(',', '.');
      } else if (dotCount >= 2) {
        rawValue = rawValue.replace(/\./g, '');
      } else if (dotCount === 1) {
        const parts = rawValue.split('.');
        if (parts[1].length === 3) {
          rawValue = rawValue.replace('.', '');
        }
      }
      return parseFloat(rawValue);
    };

    // Primeiro tenta o padrão "valor de X" - captura números com ou sem separadores
    const valorDeMatch = text.match(/valor\s+(?:de\s+)?(?:r\$\s*)?([\d]+(?:[.,][\d]+)*)/i);
    if (valorDeMatch) {
      const value = parseValorBR(valorDeMatch[1]);
      if (value > 0 && value < 100000) {
        return value;
      }
    }

    const patterns = [
      /r?\$\s*([\d]+(?:[.,][\d]+)*)/i,
      /([\d]+(?:[.,][\d]+)*)\s*reais/i
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        const value = parseValorBR(match[1]);
        if (value > 0 && value < 100000) {
          return value;
        }
      }
    }

    // Fallback: procurar números grandes (>31) que não sejam dia do mês
    const diaMatch = text.match(/dia\s+(\d{1,2})\b/i);
    const diaNumero = diaMatch ? parseInt(diaMatch[1]) : null;
    
    const allNumbers = text.match(/\b(\d{3,})\b/g);
    if (allNumbers) {
      for (const numStr of allNumbers) {
        const num = parseInt(numStr);
        if (num !== diaNumero && num > 0 && num < 100000) {
          return num;
        }
      }
    }

    return null;
  }

  extractDay(text) {
    const patterns = [
      /dia\s+(\d{1,2})/i,
      /vence\s+(?:no\s+)?dia\s+(\d{1,2})/i,
      /todo\s+dia\s+(\d{1,2})/i,
      /vencimento\s+(?:dia\s+)?(\d{1,2})/i
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        const day = parseInt(match[1]);
        if (day >= 1 && day <= 31) {
          return day;
        }
      }
    }

    return null;
  }

  detectVariable(text) {
    const variableKeywords = [
      'variavel',
      'variável',
      'muda',
      'valor muda',
      'nao sei o valor',
      'não sei o valor',
      'sem valor fixo',
      'valor diferente'
    ];

    return variableKeywords.some(kw => text.includes(kw));
  }

  extractNotificationDays(text) {
    const patterns = [
      /(\d+)\s*dias?\s*antes/i,
      /lembrete?\s+(\d+)\s*dias?/i,
      /me\s+(?:avisa|lembra)\s+(\d+)\s*dias?/i,
      /com\s+(\d+)\s*dias?\s*(?:de\s+)?antecedencia/i,
      /antecedência\s+(?:de\s+)?(\d+)\s*dias?/i
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) {
        const days = parseInt(match[1]);
        if (days >= 1 && days <= 30) {
          return days;
        }
      }
    }

    const quickPatterns = [
      { pattern: /quero\s+(?:ser\s+)?lembrado/i, days: 2 },
      { pattern: /me\s+(?:avisa|lembra)/i, days: 2 },
      { pattern: /com\s+lembrete/i, days: 2 }
    ];

    for (const qp of quickPatterns) {
      if (qp.pattern.test(text)) {
        return qp.days;
      }
    }

    return null;
  }

  capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  async processCompleteRecurring(uid, data) {
    try {
      const result = await recurringTransactionService.createRecurringTransaction(uid, {
        descricao: data.descricao,
        valor: data.isVariavel ? 0 : (data.valor || 0),
        categoria: this.inferCategory(data.descricao),
        frequencia: 'mensal',
        diaDoMes: data.diaDoMes,
        notificarAntes: data.notificarAntes || true,
        diasNotificacao: data.diasNotificacao || 2,
        isVariavel: data.isVariavel || false
      });

      return {
        success: true,
        recurring: result
      };
    } catch (error) {
      console.error('Erro ao criar transação recorrente:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  inferCategory(descricao) {
    const desc = (descricao || '').toLowerCase();
    
    const categoryMap = {
      'Moradia': ['aluguel', 'condominio', 'condomínio', 'iptu'],
      'Energia': ['energia', 'luz', 'eletrica', 'elétrica'],
      'Água': ['agua', 'água'],
      'Internet': ['internet', 'wifi'],
      'Telefone': ['celular', 'telefone'],
      'Streaming': ['netflix', 'streaming', 'disney', 'hbo', 'amazon', 'spotify'],
      'Saúde': ['academia', 'plano', 'saude', 'saúde', 'convenio', 'convênio'],
      'Seguros': ['seguro'],
      'Transporte': ['ipva', 'combustível', 'combustivel', 'estacionamento']
    };

    for (const [category, keywords] of Object.entries(categoryMap)) {
      if (keywords.some(kw => desc.includes(kw))) {
        return category;
      }
    }

    return 'Outros';
  }

  formatConfirmationMessage(data) {
    const valorStr = data.isVariavel 
      ? 'Valor variável (você informa no dia)' 
      : `R$ ${data.valor.toFixed(2)}`;

    return `✅ *Conta Recorrente Cadastrada!*

📋 *${data.descricao}*
💰 ${valorStr}
📅 Vence dia ${data.diaDoMes} de cada mês
🔔 Lembrete: ${data.diasNotificacao} dias antes

_Você receberá um lembrete antes do vencimento!_`;
  }

  formatMissingFieldsMessage(parsed) {
    const messages = {
      descricao: 'Qual é o nome da conta? (ex: Aluguel, Internet)',
      diaDoMes: 'Qual dia do mês ela vence? (ex: dia 10)',
      valor: 'Qual é o valor? (ou diga "variável" se muda todo mês)'
    };

    const missing = parsed.missingFields[0];
    if (missing) {
      const partialInfo = [];
      if (parsed.descricao) partialInfo.push(`📋 ${parsed.descricao}`);
      if (parsed.valor) partialInfo.push(`💰 R$ ${parsed.valor.toFixed(2)}`);
      if (parsed.isVariavel) partialInfo.push(`💰 Valor variável`);
      if (parsed.diaDoMes) partialInfo.push(`📅 Dia ${parsed.diaDoMes}`);

      let response = '📝 *Cadastrando conta fixa...*\n\n';
      if (partialInfo.length > 0) {
        response += partialInfo.join('\n') + '\n\n';
      }
      response += messages[missing];
      
      return {
        field: missing,
        message: response
      };
    }

    return null;
  }
}

module.exports = new RecurringParserService();
