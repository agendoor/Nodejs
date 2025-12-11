const dataLayer = require('./dataLayer');

class InsightsService {
  async getProjecaoMensal(userId) {
    try {
      const transactions = await dataLayer.getTransactions(userId, {});
      const recurringTransactions = await dataLayer.getRecurringTransactions(userId);
      const userSettings = await dataLayer.getFinancialSettings(userId);
      
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      const diaHoje = now.getDate();
      const ultimoDiaMes = endOfMonth.getDate();
      
      const monthlyTransactions = transactions.filter(t => {
        const tDate = new Date(t.data);
        return tDate >= startOfMonth && tDate <= endOfMonth;
      });
      
      const despesasRealizadas = monthlyTransactions
        .filter(t => t.valor < 0)
        .reduce((sum, t) => sum + Math.abs(t.valor), 0);
      
      const receitasRealizadasTransacoes = monthlyTransactions
        .filter(t => t.valor > 0)
        .reduce((sum, t) => sum + t.valor, 0);
      
      const recorrentesAtivas = recurringTransactions.filter(r => r.ativo !== false && r.tipo !== 'receita');
      
      const recorrentesPendentes = [];
      const recorrentesRealizadas = [];
      
      for (const rec of recorrentesAtivas) {
        const proximaExec = rec.proximaExecucao ? new Date(rec.proximaExecucao) : null;
        const diaDoMes = rec.diaDoMes || null;
        
        let venceEsteMes = false;
        let diaVencimento = 1;
        
        if (proximaExec) {
          venceEsteMes = proximaExec >= startOfMonth && proximaExec <= endOfMonth;
          diaVencimento = proximaExec.getDate();
        } else if (diaDoMes) {
          venceEsteMes = true;
          diaVencimento = diaDoMes;
        }
        
        if (!venceEsteMes && !diaDoMes) continue;
        
        if (!venceEsteMes && diaDoMes) {
          if (proximaExec && proximaExec > endOfMonth) {
            continue;
          }
          venceEsteMes = true;
          diaVencimento = diaDoMes;
        }
        
        const diaVencimentoAjustado = Math.min(diaVencimento, ultimoDiaMes);
        
        const jaLancada = this.verificarSeJaLancada(monthlyTransactions, rec);
        
        if (jaLancada) {
          recorrentesRealizadas.push({
            id: rec.id,
            descricao: rec.descricao,
            valor: Math.abs(rec.valor || 0),
            diaVencimento: diaVencimentoAjustado,
            isVariavel: rec.isVariavel || false,
            status: 'pago'
          });
        } else {
          const estaAtrasada = diaVencimentoAjustado < diaHoje;
          
          let diasParaVencer = 0;
          let diasAtraso = 0;
          
          if (estaAtrasada) {
            diasAtraso = diaHoje - diaVencimentoAjustado;
          } else {
            diasParaVencer = diaVencimentoAjustado - diaHoje;
          }
          
          const valorExibir = rec.valorPendente || rec.valor || 0;
          
          recorrentesPendentes.push({
            id: rec.id,
            descricao: rec.descricao,
            valor: Math.abs(valorExibir),
            valorPendente: rec.valorPendente ? Math.abs(rec.valorPendente) : null,
            diaVencimento: diaVencimentoAjustado,
            isVariavel: rec.isVariavel || false,
            diasParaVencer: Math.max(0, diasParaVencer),
            diasAtraso,
            status: estaAtrasada ? 'atrasado' : 'pendente',
            categoria: rec.categoria
          });
        }
      }
      
      recorrentesPendentes.sort((a, b) => a.diaVencimento - b.diaVencimento);
      
      const fontesRenda = userSettings?.fontesRenda || [];
      const fontesRendaRecebidas = [];
      const fontesRendaPendentes = [];
      
      for (const fonte of fontesRenda) {
        if (!fonte.valor || fonte.valor <= 0) continue;
        
        const diaRecebimento = fonte.diaRecebimento || 5;
        const diaRecebimentoAjustado = Math.min(diaRecebimento, ultimoDiaMes);
        
        const resultado = this.verificarFonteRendaRecebida(monthlyTransactions, fonte);
        
        if (resultado.encontrada) {
          fontesRendaRecebidas.push({
            id: fonte.tipo,
            tipo: fonte.tipo,
            nome: fonte.nome,
            valor: resultado.valorReal,
            valorConfigurado: fonte.valor,
            diaRecebimento: diaRecebimentoAjustado,
            status: 'recebido'
          });
        } else {
          const estaAtrasada = diaRecebimentoAjustado < diaHoje;
          let diasParaReceber = 0;
          let diasAtraso = 0;
          
          if (estaAtrasada) {
            diasAtraso = diaHoje - diaRecebimentoAjustado;
          } else {
            diasParaReceber = diaRecebimentoAjustado - diaHoje;
          }
          
          fontesRendaPendentes.push({
            id: fonte.tipo,
            tipo: fonte.tipo,
            nome: fonte.nome,
            valor: fonte.valor,
            diaRecebimento: diaRecebimentoAjustado,
            diasParaReceber: Math.max(0, diasParaReceber),
            diasAtraso,
            status: estaAtrasada ? 'atrasado' : 'pendente'
          });
        }
      }
      
      fontesRendaPendentes.sort((a, b) => a.diaRecebimento - b.diaRecebimento);
      
      const totalFontesRecebidas = fontesRendaRecebidas.reduce((sum, f) => sum + f.valor, 0);
      const totalFontesPendentes = fontesRendaPendentes.reduce((sum, f) => sum + f.valor, 0);
      
      const receitasRealizadas = fontesRenda.length > 0 ? totalFontesRecebidas : receitasRealizadasTransacoes;
      const receitasPendentesTotal = fontesRenda.length > 0 ? totalFontesPendentes : 0;
      
      const totalRecorrentesPendentes = recorrentesPendentes
        .filter(r => !r.isVariavel || r.valorPendente)
        .reduce((sum, r) => sum + r.valor, 0);
      
      const estimativaTotalDespesas = despesasRealizadas + totalRecorrentesPendentes;
      const rendaMensal = userSettings?.rendaMensal || 0;
      const estimativaTotalReceitas = fontesRenda.length > 0 
        ? (receitasRealizadas + receitasPendentesTotal)
        : (receitasRealizadas + receitasPendentesTotal);
      
      const saldoEstimado = estimativaTotalReceitas - estimativaTotalDespesas;
      
      return {
        mes: now.toLocaleString('pt-BR', { month: 'long', year: 'numeric' }),
        diaAtual: diaHoje,
        diasRestantes: endOfMonth.getDate() - diaHoje,
        rendaMensal,
        receitasRealizadas,
        receitas: {
          realizadas: receitasRealizadas,
          pendentes: receitasPendentesTotal,
          total: estimativaTotalReceitas
        },
        despesas: {
          realizadas: despesasRealizadas,
          pendentes: totalRecorrentesPendentes,
          total: estimativaTotalDespesas
        },
        saldoAtual: receitasRealizadas - despesasRealizadas,
        saldoEstimado,
        recorrentesPendentes,
        recorrentesRealizadas,
        fontesRendaRecebidas,
        fontesRendaPendentes,
        qtdRecorrentesPendentes: recorrentesPendentes.length,
        qtdFontesRendaPendentes: fontesRendaPendentes.length,
        qtdRecorrentesVariaveis: recorrentesPendentes.filter(r => r.isVariavel).length,
        alertas: this.gerarAlertas(recorrentesPendentes, saldoEstimado, rendaMensal)
      };
    } catch (error) {
      console.error('Erro ao calcular projeção mensal:', error);
      throw error;
    }
  }
  
  verificarFonteRendaRecebida(monthlyTransactions, fonte) {
    const nomesFonte = [fonte.nome, fonte.tipo].filter(Boolean).map(n => n.toLowerCase());
    
    const palavrasChave = {
      'salario': ['salário', 'salario', 'pagamento', 'ordenado', 'remuneração', 'folha'],
      'vale_salarial': ['adiantamento', 'vale salarial', 'antecipação', 'vale'],
      'vale_alimentacao': ['vale alimentação', 'va', 'alimentação', 'alimentacao', 'alelo', 'sodexo', 'ticket'],
      'vale_refeicao': ['vale refeição', 'vr', 'refeição', 'refeicao', 'alelo', 'sodexo', 'ticket'],
      'vale_transporte': ['vale transporte', 'vt', 'transporte', 'bilhete'],
      'bonus': ['bonus', 'bônus', 'plr', 'participação', 'gratificação', '13']
    };
    
    const palavrasDoTipo = palavrasChave[fonte.tipo] || [];
    
    for (const t of monthlyTransactions) {
      if (t.valor <= 0) continue;
      
      if (t.fonteRendaId === fonte.tipo || t.fonteRendaTipo === fonte.tipo) {
        return { encontrada: true, valorReal: t.valor };
      }
      
      const textoTransacao = [
        t.texto?.toLowerCase(),
        t.descricao?.toLowerCase(),
        t.categoria?.toLowerCase()
      ].filter(Boolean).join(' ');
      
      for (const nomeFonte of nomesFonte) {
        if (textoTransacao.includes(nomeFonte)) {
          return { encontrada: true, valorReal: t.valor };
        }
      }
      
      for (const palavra of palavrasDoTipo) {
        if (textoTransacao.includes(palavra.toLowerCase())) {
          return { encontrada: true, valorReal: t.valor };
        }
      }
    }
    
    return { encontrada: false, valorReal: 0 };
  }
  
  extrairDiaDoMes(dataISO) {
    if (!dataISO) return null;
    try {
      const data = new Date(dataISO);
      return data.getDate();
    } catch {
      return null;
    }
  }
  
  verificarSeJaLancada(monthlyTransactions, recorrente) {
    return monthlyTransactions.some(t => {
      if (t.recurringId === recorrente.id) return true;
      
      if (t.origem === 'recorrente' && t.texto?.toLowerCase().includes(recorrente.descricao?.toLowerCase())) {
        return true;
      }
      
      if (t.categoria?.toLowerCase() === recorrente.categoria?.toLowerCase() && 
          Math.abs(Math.abs(t.valor) - Math.abs(recorrente.valor || 0)) < 1) {
        const tDate = new Date(t.data);
        const diaVenc = recorrente.diaDoMes || 1;
        if (Math.abs(tDate.getDate() - diaVenc) <= 5) {
          return true;
        }
      }
      
      return false;
    });
  }
  
  gerarAlertas(recorrentesPendentes, saldoEstimado, rendaMensal) {
    const alertas = [];
    
    const proximasAVencer = recorrentesPendentes.filter(r => r.diasParaVencer <= 3 && r.diasParaVencer >= 0);
    if (proximasAVencer.length > 0) {
      alertas.push({
        tipo: 'aviso',
        titulo: 'Contas próximas do vencimento',
        mensagem: `Você tem ${proximasAVencer.length} conta(s) vencendo nos próximos 3 dias`,
        contas: proximasAVencer.map(r => r.descricao)
      });
    }
    
    const atrasadas = recorrentesPendentes.filter(r => r.status === 'atrasado');
    if (atrasadas.length > 0) {
      alertas.push({
        tipo: 'urgente',
        titulo: 'Contas atrasadas',
        mensagem: `Você tem ${atrasadas.length} conta(s) que já passaram do vencimento`,
        contas: atrasadas.map(r => r.descricao)
      });
    }
    
    if (saldoEstimado < 0) {
      alertas.push({
        tipo: 'alerta',
        titulo: 'Saldo negativo estimado',
        mensagem: `Com as despesas pendentes, você pode terminar o mês com saldo negativo de R$ ${Math.abs(saldoEstimado).toFixed(2)}`
      });
    }
    
    const variaveisSemValor = recorrentesPendentes.filter(r => r.isVariavel && !r.valorPendente);
    if (variaveisSemValor.length > 0) {
      alertas.push({
        tipo: 'info',
        titulo: 'Contas com valor variável',
        mensagem: `${variaveisSemValor.length} conta(s) têm valor variável e não foram incluídas na estimativa`,
        contas: variaveisSemValor.map(r => r.descricao)
      });
    }
    
    return alertas;
  }

  async getMetasProgress(userId) {
    try {
      const transactions = await dataLayer.getTransactions(userId, {});
      const userSettings = await dataLayer.getFinancialSettings(userId);
      const recurringTransactions = await dataLayer.getRecurringTransactions(userId);
      
      const rendaMensal = userSettings?.rendaMensal || 0;
      const metas = userSettings?.metaDistribuicao || {
        fixos: 50,
        variaveis: 30,
        extra: 10,
        investimentos: 10
      };

      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      
      const monthlyTransactions = transactions.filter(t => {
        const tDate = new Date(t.data);
        return tDate >= startOfMonth;
      });

      const fixedCategories = ['Moradia', 'Aluguel', 'Energia', 'Água', 'Internet', 'Celular', 'Seguro', 'Condomínio'];
      const variableCategories = ['Alimentação', 'Transporte', 'Saúde', 'Compras', 'Mercado'];
      const extraCategories = ['Lazer', 'Entretenimento', 'Restaurante', 'Viagem'];
      const investmentCategories = ['Investimento', 'Poupança', 'Aplicação'];

      let gastosFixos = 0;
      let gastosVariaveis = 0;
      let gastosExtra = 0;
      let investimentos = 0;

      monthlyTransactions.forEach(t => {
        if (t.valor >= 0) return;
        const valor = Math.abs(t.valor);
        const categoria = t.categoria || '';

        if (fixedCategories.some(c => categoria.toLowerCase().includes(c.toLowerCase()))) {
          gastosFixos += valor;
        } else if (investmentCategories.some(c => categoria.toLowerCase().includes(c.toLowerCase()))) {
          investimentos += valor;
        } else if (extraCategories.some(c => categoria.toLowerCase().includes(c.toLowerCase()))) {
          gastosExtra += valor;
        } else if (variableCategories.some(c => categoria.toLowerCase().includes(c.toLowerCase()))) {
          gastosVariaveis += valor;
        } else {
          gastosVariaveis += valor;
        }
      });

      const recorrentesAtivas = recurringTransactions.filter(r => r.ativo);
      const totalRecorrentes = recorrentesAtivas.reduce((sum, r) => sum + Math.abs(r.valor || 0), 0);

      const calcPercentual = (valor) => {
        if (rendaMensal <= 0) return 0;
        return Math.min((valor / rendaMensal) * 100, 100);
      };

      return {
        metas,
        rendaMensal,
        progresso: {
          fixos: calcPercentual(gastosFixos),
          variaveis: calcPercentual(gastosVariaveis),
          extra: calcPercentual(gastosExtra),
          investimentos: calcPercentual(investimentos)
        },
        valores: {
          fixos: gastosFixos,
          variaveis: gastosVariaveis,
          extra: gastosExtra,
          investimentos: investimentos
        },
        totalGastos: gastosFixos + gastosVariaveis + gastosExtra,
        totalRecorrentes,
        percentualTotal: calcPercentual(gastosFixos + gastosVariaveis + gastosExtra)
      };
    } catch (error) {
      console.error('Erro ao calcular progresso das metas:', error);
      throw error;
    }
  }

  async generateInsights(userId) {
    try {
      const transactions = await dataLayer.getTransactions(userId, {});
      
      if (!transactions || transactions.length === 0) {
        return [];
      }

      const insights = [];
      
      const totalExpenses = transactions
        .filter(t => t.valor < 0)
        .reduce((sum, t) => sum + Math.abs(t.valor), 0);
      
      const totalIncome = transactions
        .filter(t => t.valor > 0)
        .reduce((sum, t) => sum + t.valor, 0);
      
      const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100) : 0;
      
      if (savingsRate > 30) {
        insights.push({
          id: 'savings-achievement',
          type: 'achievement',
          title: 'Excelente Economia!',
          description: `Você está economizando ${savingsRate.toFixed(0)}% da sua renda. Continue assim!`,
          value: `Taxa de poupança: ${savingsRate.toFixed(1)}%`
        });
      } else if (savingsRate < 10 && totalIncome > 0) {
        insights.push({
          id: 'savings-warning',
          type: 'warning',
          title: 'Atenção aos Gastos',
          description: 'Sua taxa de economia está baixa. Considere revisar suas despesas.',
          value: `Taxa de poupança: ${savingsRate.toFixed(1)}%`
        });
      }
      
      const categoryExpenses = {};
      transactions
        .filter(t => t.valor < 0)
        .forEach(t => {
          const category = t.categoria || 'Outros';
          categoryExpenses[category] = (categoryExpenses[category] || 0) + Math.abs(t.valor);
        });
      
      const topCategory = Object.entries(categoryExpenses)
        .sort((a, b) => b[1] - a[1])[0];
      
      if (topCategory && totalExpenses > 0) {
        const percentage = (topCategory[1] / totalExpenses * 100).toFixed(0);
        insights.push({
          id: 'top-category',
          type: 'trend',
          title: 'Categoria com Maior Gasto',
          description: `Você gastou mais em ${topCategory[0]} este mês.`,
          value: `R$ ${topCategory[1].toFixed(2)} (${percentage}%)`
        });
      }
      
      const recentTransactions = transactions.slice(0, 30);
      const previousTransactions = transactions.slice(30, 60);
      
      const recentExpenses = recentTransactions
        .filter(t => t.valor < 0)
        .reduce((sum, t) => sum + Math.abs(t.valor), 0);
      
      const previousExpenses = previousTransactions
        .filter(t => t.valor < 0)
        .reduce((sum, t) => sum + Math.abs(t.valor), 0);
      
      if (previousExpenses > 0) {
        const difference = ((recentExpenses - previousExpenses) / previousExpenses * 100);
        
        if (difference < -10) {
          insights.push({
            id: 'expense-reduction',
            type: 'achievement',
            title: 'Redução de Gastos',
            description: `Você reduziu seus gastos em ${Math.abs(difference).toFixed(0)}% comparado ao período anterior!`,
            value: `Economia de R$ ${(previousExpenses - recentExpenses).toFixed(2)}`
          });
        } else if (difference > 20) {
          insights.push({
            id: 'expense-increase',
            type: 'warning',
            title: 'Aumento nos Gastos',
            description: `Seus gastos aumentaram ${difference.toFixed(0)}% comparado ao período anterior.`,
            value: `Aumento de R$ ${(recentExpenses - previousExpenses).toFixed(2)}`
          });
        }
      }
      
      if (totalExpenses > 0 && totalIncome > totalExpenses) {
        const projectedSavings = (totalIncome - totalExpenses) * 12;
        insights.push({
          id: 'savings-projection',
          type: 'tip',
          title: 'Projeção de Economia Anual',
          description: 'Mantendo este ritmo, você pode economizar uma quantia significativa este ano!',
          value: `Estimativa: R$ ${projectedSavings.toFixed(2)}`
        });
      }

      return insights;
    } catch (error) {
      console.error('Erro ao gerar insights:', error);
      throw error;
    }
  }
}

module.exports = new InsightsService();
