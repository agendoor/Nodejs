class QueryParserService {
  parseQuery(text) {
    const lowerText = text.toLowerCase().trim();
    
    console.log(`🔍 Analisando consulta: "${lowerText}"`);

    const queryKeywords = [
      'quanto gastei', 'quanto eu gastei', 'quanto paguei', 
      'qual foi', 'quais foram', 'me mostra', 'mostra',
      'total de', 'soma de', 'gastos com', 'despesas com',
      'receitas de', 'ganhos de', 'quanto recebi', 'quanto ganhei'
    ];

    const isQuery = queryKeywords.some(keyword => lowerText.includes(keyword));
    
    if (!isQuery) {
      return null;
    }

    const period = this.extractPeriod(lowerText);
    const category = this.extractCategory(lowerText);
    const transactionType = this.extractTransactionType(lowerText);

    console.log(`📊 Consulta identificada:`, { period, category, transactionType });

    return {
      type: 'query',
      period,
      category,
      transactionType,
      rawText: text
    };
  }

  extractPeriod(text) {
    const today = new Date();
    
    if (text.includes('hoje')) {
      return {
        label: 'Hoje',
        startDate: this.startOfDay(today),
        endDate: this.endOfDay(today)
      };
    }

    if (text.includes('ontem')) {
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      return {
        label: 'Ontem',
        startDate: this.startOfDay(yesterday),
        endDate: this.endOfDay(yesterday)
      };
    }

    if (text.includes('essa semana') || text.includes('esta semana') || text.includes('semana atual')) {
      return {
        label: 'Esta semana',
        startDate: this.startOfWeek(today),
        endDate: this.endOfDay(today)
      };
    }

    if (text.includes('semana passada') || text.includes('última semana') || text.includes('ultima semana')) {
      const lastWeekStart = new Date(today);
      lastWeekStart.setDate(lastWeekStart.getDate() - 7);
      return {
        label: 'Semana passada',
        startDate: this.startOfWeek(lastWeekStart),
        endDate: this.endOfWeek(lastWeekStart)
      };
    }

    if (text.includes('esse mês') || text.includes('este mês') || text.includes('mês atual')) {
      return {
        label: 'Este mês',
        startDate: this.startOfMonth(today),
        endDate: this.endOfDay(today)
      };
    }

    if (text.includes('mês passado') || text.includes('último mês') || text.includes('ultimo mês')) {
      const lastMonth = new Date(today);
      lastMonth.setMonth(lastMonth.getMonth() - 1);
      return {
        label: 'Mês passado',
        startDate: this.startOfMonth(lastMonth),
        endDate: this.endOfMonth(lastMonth)
      };
    }

    if (text.includes('esse ano') || text.includes('este ano') || text.includes('ano atual')) {
      return {
        label: 'Este ano',
        startDate: this.startOfYear(today),
        endDate: this.endOfDay(today)
      };
    }

    if (text.includes('ano passado') || text.includes('último ano') || text.includes('ultimo ano')) {
      const lastYear = new Date(today);
      lastYear.setFullYear(lastYear.getFullYear() - 1);
      return {
        label: 'Ano passado',
        startDate: this.startOfYear(lastYear),
        endDate: this.endOfYear(lastYear)
      };
    }

    const monthsMatch = text.match(/(\d+)\s*meses?/);
    if (monthsMatch) {
      const months = parseInt(monthsMatch[1]);
      const startDate = new Date(today);
      startDate.setMonth(startDate.getMonth() - months);
      return {
        label: `Últimos ${months} meses`,
        startDate: this.startOfDay(startDate),
        endDate: this.endOfDay(today)
      };
    }

    const daysMatch = text.match(/(\d+)\s*dias?/);
    if (daysMatch) {
      const days = parseInt(daysMatch[1]);
      const startDate = new Date(today);
      startDate.setDate(startDate.getDate() - days);
      return {
        label: `Últimos ${days} dias`,
        startDate: this.startOfDay(startDate),
        endDate: this.endOfDay(today)
      };
    }

    return {
      label: 'Todo o período',
      startDate: null,
      endDate: null
    };
  }

  extractCategory(text) {
    const categoryMappings = {
      'alimentação': ['alimentação', 'alimentacao', 'comida', 'refeição', 'refeicao', 'almoço', 'almoco', 'jantar', 'café', 'cafe', 'lanche'],
      'transporte': ['transporte', 'combustível', 'combustivel', 'gasolina', 'uber', 'táxi', 'taxi', 'ônibus', 'onibus', 'passagem'],
      'moradia': ['moradia', 'aluguel', 'condomínio', 'condominio', 'água', 'agua', 'luz', 'energia', 'internet', 'conta fixa'],
      'saúde': ['saúde', 'saude', 'farmácia', 'farmacia', 'médico', 'medico', 'remédio', 'remedio', 'hospital'],
      'educação': ['educação', 'educacao', 'escola', 'faculdade', 'curso', 'livro', 'material escolar'],
      'lazer': ['lazer', 'entretenimento', 'diversão', 'diversao', 'cinema', 'show', 'viagem', 'passeio'],
      'salário': ['salário', 'salario', 'pagamento', 'holerite'],
      'investimento': ['investimento', 'rendimento', 'dividendo', 'juros'],
      'gasto extra': ['gasto extra', 'extra', 'imprevisto', 'emergência', 'emergencia'],
      'outros': ['outros', 'geral', 'diversos']
    };

    for (const [category, keywords] of Object.entries(categoryMappings)) {
      if (keywords.some(keyword => text.includes(keyword))) {
        return category;
      }
    }

    return null;
  }

  extractTransactionType(text) {
    const expenseKeywords = ['gastei', 'paguei', 'despesa', 'gasto', 'comprei'];
    const incomeKeywords = ['recebi', 'ganhei', 'receita', 'ganho', 'rendimento'];

    if (expenseKeywords.some(k => text.includes(k))) {
      return 'despesa';
    }
    if (incomeKeywords.some(k => text.includes(k))) {
      return 'receita';
    }
    return null;
  }

  startOfDay(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  endOfDay(date) {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
  }

  startOfWeek(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    d.setDate(diff);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  endOfWeek(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + 6;
    d.setDate(diff);
    d.setHours(23, 59, 59, 999);
    return d;
  }

  startOfMonth(date) {
    const d = new Date(date);
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  endOfMonth(date) {
    const d = new Date(date);
    d.setMonth(d.getMonth() + 1);
    d.setDate(0);
    d.setHours(23, 59, 59, 999);
    return d;
  }

  startOfYear(date) {
    const d = new Date(date);
    d.setMonth(0, 1);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  endOfYear(date) {
    const d = new Date(date);
    d.setMonth(11, 31);
    d.setHours(23, 59, 59, 999);
    return d;
  }

  async executeQuery(uid, dataLayer, query) {
    console.log(`📊 Executando consulta para UID: ${uid}`);
    
    const transactions = await dataLayer.getTransactions(uid);
    
    let filtered = transactions;

    if (query?.transactionType) {
      filtered = filtered.filter(t => t.tipo === query.transactionType);
    }

    if (query?.category) {
      filtered = filtered.filter(t => {
        const cat = (t.categoria || '').toLowerCase();
        return cat.includes(query.category.toLowerCase());
      });
    }

    if (query?.period?.startDate) {
      filtered = filtered.filter(t => {
        const transDate = new Date(t.data);
        return transDate >= query.period.startDate;
      });
    }

    if (query?.period?.endDate) {
      filtered = filtered.filter(t => {
        const transDate = new Date(t.data);
        return transDate <= query.period.endDate;
      });
    }

    const total = filtered.reduce((sum, t) => sum + (t.valor || 0), 0);
    const count = filtered.length;

    const byCategory = {};
    filtered.forEach(t => {
      const cat = t.categoria || 'Outros';
      if (!byCategory[cat]) {
        byCategory[cat] = { total: 0, count: 0 };
      }
      byCategory[cat].total += t.valor || 0;
      byCategory[cat].count += 1;
    });

    return {
      total,
      count,
      byCategory,
      transactions: filtered.slice(0, 10),
      period: query.period.label,
      category: query.category,
      transactionType: query.transactionType
    };
  }

  formatQueryResponse(result, query) {
    const typeLabel = query?.transactionType === 'receita' ? 'Receitas' : 
                      query?.transactionType === 'despesa' ? 'Despesas' : 'Movimentações';
    
    let response = `📊 *Resumo de ${typeLabel}*\n\n`;
    response += `📅 Período: ${result?.period || 'Todo o período'}\n`;
    
    if (result.category) {
      response += `📁 Categoria: ${result.category}\n`;
    }
    
    response += `\n💰 *Total: R$ ${result.total.toFixed(2)}*\n`;
    response += `📋 Quantidade: ${result.count} transações\n`;

    if (Object.keys(result.byCategory).length > 1) {
      response += '\n📈 *Por Categoria:*\n';
      const sorted = Object.entries(result.byCategory)
        .sort((a, b) => b[1].total - a[1].total);
      
      for (const [cat, data] of sorted.slice(0, 5)) {
        response += `• ${cat}: R$ ${data.total.toFixed(2)} (${data.count}x)\n`;
      }
    }

    if (result.transactions.length > 0) {
      response += '\n📋 *Últimas transações:*\n';
      for (const t of result.transactions.slice(0, 5)) {
        const icon = t.tipo === 'receita' ? '✅' : '❌';
        response += `${icon} ${t.descricao}: R$ ${t.valor.toFixed(2)}\n`;
      }
    }

    return response;
  }
}

const queryParserService = new QueryParserService();
module.exports = queryParserService;
