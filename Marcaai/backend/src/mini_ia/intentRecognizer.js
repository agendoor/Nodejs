class IntentRecognizer {
  constructor() {
    this.intencoes = this.carregarIntencoes();
  }

  carregarIntencoes() {
    return {
      adicionar_transacao: {
        tipo: 'adicionar_transacao',
        palavrasChave: [
          // Palavras de DESPESA
          'gastei', 'paguei', 'comprei', 'torrei', 'desembolsei', 'soltei', 'larguei', 'dei',
          'torrando', 'gastando', 'pagando', 'rasgando', 'saindo', 'foi', 'fui', 'perdi',
          'custou', 'ficou', 'saiu', 'deu', 'valeu', 'cobrou', 'cobraram', 'cobrei',
          'mandei', 'transferi', 'passei', 'acertei', 'quitei', 'paguei pro', 'paguei pra',
          'dei pro', 'dei pra', 'mandei pix', 'fiz pix', 'troco pro', 'troco pra',
          
          // Palavras de RECEITA/ENTRADA
          'recebi', 'ganhei', 'entrou', 'caiu', 'depositaram', 'creditaram', 'chegou',
          'pingou', 'veio', 'transferiram', 'mandaram pra mim',
          
          // Benefícios (RECEITA)
          'va', 'vr', 'vt', 'vale alimentacao', 'vale refeicao', 'vale transporte',
          'salario', 'salário', 'plr', 'ppr', 'bonus', 'bônus', 'decimo terceiro', '13o',
          'ferias', 'férias', 'holerite', 'freelance', 'freela', 'comissao', 'comissão',
          'rendimento', 'dividendo', 'pensao', 'pensão', 'mesada', 'auxilio', 'auxílio',
          'restituicao', 'restituição', 'reembolso', 'cashback', 'premio', 'prêmio',
          
          // Comandos gerais
          'adicionar', 'registrar', 'lançar', 'lancar', 'anotar', 'incluir', 'colocar', 'botar',
          'reais', 'conto', 'pila', 'mango', 'real', 'pratas', 'dinheiro',
          
          // Serviços prestados (DESPESA)
          'ajudante', 'diarista', 'faxineira', 'pedreiro', 'eletricista', 'encanador',
          'jardineiro', 'pintor', 'tecnico', 'técnico', 'baba', 'babá', 'cuidador',
          'passadeira', 'costureira', 'personal', 'piscineiro', 'motorista', 'porteiro',
          'marceneiro', 'carpinteiro', 'zelador',
          
          // Contas e serviços (DESPESA)
          'conta do', 'conta da', 'boleto', 'fatura', 'parcela',
          'spotify', 'netflix', 'amazon', 'prime', 'disney', 'hbo', 'youtube', 'deezer', 'globoplay',
          'ifood', 'uber', 'rappi', '99', 'indriver',
          'academia', 'gympass', 'smart fit', 'smartfit',
          'luz', 'agua', 'água', 'gas', 'gás', 'aluguel', 'condominio', 'internet', 'telefone'
        ],
        padroes: [
          /(?:gastei|paguei|comprei|torrei|desembolsei)\s+(?:r\$?\s*)?([\d,.]+)/i,
          /(?:recebi|ganhei|entrou|caiu|depositaram|pingou|veio|chegou)\s+(?:r\$?\s*)?([\d,.]+)/i,
          /caiu\s+(?:o\s+|meu\s+|minha\s+)?(?:va|vr|vt|salario|salário|pagamento|beneficio|benefício)/i,
          /(?:va|vr|vt|salario|salário|plr|bonus|ferias|freelance)\s+(?:de\s+)?(?:r\$?\s*)?([\d,.]+)/i,
          /(?:adicionar|registrar|lancar|lançar|anotar)\s+(?:um\s+)?(?:gasto|despesa|receita|entrada|saida)/i,
          // Padrão: nome do serviço + valor (ex: "spotify 21,90", "netflix 55,90")
          /(?:spotify|netflix|disney|hbo|youtube|deezer|globoplay|amazon|prime|ifood|uber|rappi|gympass|academia)\s+(?:r\$?\s*)?([\d,.]+)/i,
          /(?:luz|agua|água|gas|gás|aluguel|condominio|internet|telefone)\s+(?:r\$?\s*)?([\d,.]+)/i,
          /(\d+(?:[,.]\d+)?)\s*(?:reais|r\$|brl|conto|pila)?\s*(?:em|de|com|no|na|pro?|para?)/i,
          /(?:paguei|dei\s+(?:pro?|para?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?\w+\s+(?:r\$?\s*)?([\d,.]+)/i,
          /(?:foi|saiu|deu|custou|ficou|valeu)\s+(?:r\$?\s*)?([\d,.]+)/i,
          /(?:gastei|paguei|comprei)\s+(?:em|no|na|com)\s+/i,
          /(?:r\$|R\$)\s*[\d,.]+/i,
          /(?:parcela|prestacao|prestação)\s+(?:de\s+)?(?:r\$?\s*)?([\d,.]+)/i,
          /(?:boleto|conta|fatura)\s+(?:de\s+)?(?:r\$?\s*)?([\d,.]+)/i,
          /(?:gorjeta|caixinha|troco)\s+(?:de\s+)?(?:r\$?\s*)?([\d,.]+)/i,
          /(?:mandei|transferi|passei|acertei|quitei)\s+(?:r\$?\s*)?([\d,.]+)/i,
          /(?:mandei|fiz)\s+(?:um\s+)?pix\s+(?:de\s+)?(?:r\$?\s*)?([\d,.]+)/i,
          /(?:mandei|dei|transferi|passei)\s+(?:r\$?\s*)?([\d,.]+)\s+(?:pro?|pra?|para?)/i,
          /(?:paguei|dei|mandei)\s+(?:o\s+|a\s+)?(?:meu\s+|minha\s+)?(?:ajudante|diarista|faxineira|pedreiro|eletricista|encanador|jardineiro|pintor|tecnico|baba|cuidador)/i,
          /([\d,.]+)\s*(?:reais?|r\$)?\s+(?:pro?|pra?|para?\s+o?|para?\s+a?)?\s*(?:meu|minha)?\s*(?:ajudante|diarista|faxineira|pedreiro|eletricista|encanador|jardineiro|pintor|tecnico|baba|cuidador)/i,
          /(?:dei\s+um\s+)?(?:troco|dinheiro|grana)\s+(?:pro?|pra?|para?)/i,
          /(?:paguei|acertei|quitei)\s+(?:a\s+)?(?:conta|fatura|boleto|parcela)/i,
          /(?:paguei|dei)\s+(?:r\$?\s*)?([\d,.]+)\s+(?:pro?|pra?|para?)\s+(?:o\s+|a\s+)?(?:meu|minha)?\s+\w+/i
        ],
        peso: 1.0
      },
      consultar_saldo: {
        tipo: 'consultar_saldo',
        palavrasChave: [
          'saldo', 'quanto tenho', 'meu saldo', 'saldo atual', 'disponível', 'disponivel',
          'sobrou', 'resta', 'restando', 'sobrando', 'tem quanto', 'tenho quanto',
          'minha grana', 'meu dinheiro', 'minhas economias', 'quanto ta', 'quanto está',
          'como ta', 'como está', 'situacao', 'situação', 'balanço', 'balanco'
        ],
        padroes: [
          /(?:qual|quanto)\s+(?:e|é|eh)?\s*(?:o|meu)?\s*saldo/i,
          /saldo\s*(?:atual|total|disponivel|disponível)?/i,
          /quanto\s+(?:eu\s+)?tenho/i,
          /quanto\s+(?:ta|está|esta)\s+(?:meu\s+)?saldo/i,
          /(?:como|qual)\s+(?:ta|está|esta)\s+(?:minha\s+)?(?:conta|situacao|situação)/i,
          /quanto\s+(?:sobrou|resta|tenho\s+ainda)/i,
          /(?:ver|mostrar|exibir)\s+(?:meu\s+)?saldo/i,
          /(?:tenho|sobrou|resta)\s+quanto/i
        ],
        peso: 1.0
      },
      consultar_gastos: {
        tipo: 'consultar_gastos',
        palavrasChave: [
          'quanto gastei', 'gastos', 'despesas', 'quanto paguei', 'gastando', 'saidas',
          'saídas', 'extrato', 'movimentacoes', 'movimentações', 'resumo', 'total gasto',
          'onde gastei', 'gastei com', 'gastei em', 'paguei com', 'custos', 'despesa'
        ],
        padroes: [
          /quanto\s+(?:eu\s+)?gastei/i,
          /(?:meus|minhas|os|as)?\s*(?:gastos|despesas)/i,
          /total\s+de\s+(?:gastos|despesas)/i,
          /despesas\s+(?:do|de|desse|dessa|nesse|nessa)/i,
          /(?:quanto|qual)\s+(?:foi|foram)\s+(?:os|as|meus|minhas)?\s*(?:gastos|despesas)/i,
          /(?:ver|mostrar|exibir)\s+(?:meus|minhas)?\s*(?:gastos|despesas)/i,
          /gastei\s+(?:quanto|com\s+que|em\s+que)/i,
          /(?:resumo|extrato)\s+(?:de|dos|das)?\s*(?:gastos|despesas)/i,
          /onde\s+(?:eu\s+)?(?:gastei|paguei)/i,
          /(?:com|em)\s+(?:que|o\s+que)\s+(?:eu\s+)?gastei/i
        ],
        peso: 1.0
      },
      consultar_receitas: {
        tipo: 'consultar_receitas',
        palavrasChave: [
          'quanto recebi', 'receitas', 'ganhos', 'entradas', 'quanto ganhei', 'rendimentos',
          'recebimentos', 'salario', 'salário', 'faturamento', 'lucro', 'rendeu'
        ],
        padroes: [
          /quanto\s+(?:eu\s+)?(?:recebi|ganhei)/i,
          /(?:minhas|as)?\s*(?:receitas|entradas)/i,
          /total\s+de\s+(?:receitas|ganhos|entradas)/i,
          /(?:quanto|qual)\s+(?:foi|foram)\s+(?:os|as)?\s*(?:ganhos|receitas|entradas)/i,
          /(?:ver|mostrar|exibir)\s+(?:minhas)?\s*(?:receitas|entradas)/i,
          /(?:resumo|extrato)\s+(?:de|dos|das)?\s*(?:receitas|entradas)/i
        ],
        peso: 1.0
      },
      listar_transacoes: {
        tipo: 'listar_transacoes',
        palavrasChave: [
          'listar', 'mostrar', 'ver', 'exibir', 'ultimas', 'últimas', 'historico', 'histórico',
          'minhas transacoes', 'minhas transações', 'lancamentos', 'lançamentos', 'extrato'
        ],
        padroes: [
          /(?:listar|mostrar|ver|exibir)\s+(?:minhas\s+)?(?:transacoes|transações|movimentacoes|movimentações)/i,
          /(?:ultimas|últimas|ultimos|últimos)\s+(?:\d+\s+)?(?:transacoes|transações|movimentacoes|movimentações|lancamentos|lançamentos)/i,
          /historico\s+(?:de\s+)?(?:transacoes|transações|movimentacoes|movimentações)?/i,
          /(?:meu|minha)\s+(?:historico|histórico|extrato)/i,
          /(?:ver|mostrar)\s+(?:tudo|todas?\s+as?\s+)?(?:transacoes|transações)/i
        ],
        peso: 0.9
      },
      consultar_cliente: {
        tipo: 'consultar_cliente',
        palavrasChave: ['cliente', 'usuario', 'usuário', 'conta de', 'dados de', 'perfil'],
        padroes: [
          /(?:consulta|consultar|ver|buscar)\s+cliente\s*(\d+)?/i,
          /cliente\s*(\d+)/i,
          /dados\s+(?:do|da)\s+cliente\s*(\d+)?/i,
          /(?:meu|minha)\s+perfil/i,
          /(?:meus|minhas)\s+dados/i
        ],
        peso: 0.9
      },
      criar_categoria: {
        tipo: 'criar_categoria',
        palavrasChave: ['criar categoria', 'nova categoria', 'adicionar categoria', 'cadastrar categoria'],
        padroes: [
          /(?:criar|adicionar|nova|cadastrar)\s+categoria/i,
          /categoria\s+(?:nova|chamada)/i,
          /quero\s+(?:uma\s+)?(?:nova\s+)?categoria/i
        ],
        peso: 0.8
      },
      relatorio: {
        tipo: 'relatorio',
        palavrasChave: [
          'relatorio', 'relatório', 'resumo', 'balanco', 'balanço', 'extrato', 'fechamento',
          'consolidado', 'analise', 'análise', 'performance'
        ],
        padroes: [
          /(?:gerar|criar|ver|mostrar|fazer)\s+(?:o\s+)?(?:relatorio|relatório)/i,
          /(?:resumo|balanço|balanco)\s+(?:mensal|semanal|anual|financeiro)/i,
          /(?:fechamento|extrato)\s*(?:do|de|mensal)?/i,
          /(?:como|qual)\s+(?:foi|esta|está)\s+(?:meu\s+)?mes/i,
          /analise\s+(?:financeira|mensal|semanal)/i
        ],
        peso: 0.9
      },
      ajuda: {
        tipo: 'ajuda',
        palavrasChave: [
          'ajuda', 'help', 'como usar', 'comandos', 'o que voce faz', 'o que você faz',
          'funciona', 'funcionalidades', 'tutorial', 'menu', 'opcoes', 'opções', 'instrucoes', 'instruções'
        ],
        padroes: [
          /(?:preciso\s+de\s+)?ajuda/i,
          /(?:como|o\s+que)\s+(?:voce|você|vc)\s+(?:faz|pode\s+fazer)/i,
          /(?:quais|lista\s+de)\s+comandos/i,
          /como\s+(?:funciona|usar|utilizar)/i,
          /(?:me\s+)?(?:ensina|explica)/i,
          /o\s+que\s+(?:eu\s+)?(?:posso|consigo)\s+fazer/i,
          /(?:mostrar|ver)\s+(?:o\s+)?menu/i
        ],
        peso: 0.7
      },
      saudacao: {
        tipo: 'saudacao',
        palavrasChave: [
          'oi', 'ola', 'olá', 'bom dia', 'boa tarde', 'boa noite', 'e ai', 'eai', 'fala', 'salve',
          'hey', 'hello', 'hi', 'opa', 'oie', 'oii', 'oiii', 'olar', 'blz', 'beleza', 'suave',
          'tranquilo', 'tudo bem', 'tudo bom', 'como vai', 'td bem'
        ],
        padroes: [
          /^(?:oi+|ola|olá|hey|hi|hello|fala|salve|opa|oie?)\s*[!?.]*$/i,
          /^(?:bom\s+dia|boa\s+tarde|boa\s+noite)\s*[!?.]*$/i,
          /^(?:e\s*ai+|eai+|blz|beleza|suave)\s*[!?.]*$/i,
          /^(?:tudo\s+bem|tudo\s+bom|como\s+vai|td\s+bem)\s*[!?.]*$/i
        ],
        peso: 0.5
      },
      transferir: {
        tipo: 'transferir',
        palavrasChave: [
          'transferir', 'transferencia', 'transferência', 'mover', 'passar', 'mandar',
          'enviar', 'tirar de', 'puxar de'
        ],
        padroes: [
          /transferir\s+(?:r\$?\s*)?([\d,.]+)\s*(?:de|da|do)?\s*(\w+)\s*(?:para|pra)\s*(\w+)/i,
          /(?:fazer|realizar)\s+transferencia/i,
          /(?:mover|passar)\s+(?:dinheiro|grana)\s+(?:de|da|do)/i,
          /(?:tirar|puxar)\s+(?:r\$?\s*)?([\d,.]+)\s*(?:de|da|do)/i
        ],
        peso: 0.9
      },
      editar_transacao: {
        tipo: 'editar_transacao',
        palavrasChave: [
          'editar', 'alterar', 'modificar', 'corrigir', 'mudar', 'trocar', 'arrumar', 'ajustar'
        ],
        padroes: [
          /(?:editar|alterar|modificar|corrigir|arrumar|ajustar)\s+(?:a\s+)?(?:transacao|transação|gasto|despesa|receita)/i,
          /(?:mudar|trocar)\s+(?:o\s+)?(?:valor|categoria|descricao|descrição|data)/i,
          /(?:errei|erro)\s+(?:o\s+)?(?:valor|categoria|lancamento|lançamento)/i,
          /(?:estava|estava|era)\s+(?:errado|errada|incorreto)/i
        ],
        peso: 0.8
      },
      excluir_transacao: {
        tipo: 'excluir_transacao',
        palavrasChave: [
          'excluir', 'deletar', 'remover', 'apagar', 'cancelar', 'desfazer', 'tirar'
        ],
        padroes: [
          /(?:excluir|deletar|remover|apagar)\s+(?:a\s+)?(?:transacao|transação|gasto|despesa|receita|lancamento|lançamento)/i,
          /(?:cancelar|desfazer)\s+(?:ultima|último|ultimo|última)\s+(?:transacao|transação|lancamento|lançamento)/i,
          /(?:nao|não)\s+(?:era|foi)\s+(?:isso|esse|essa)/i,
          /(?:tirar|remover)\s+(?:esse|essa|este|esta)\s+(?:gasto|despesa|lancamento|lançamento)/i
        ],
        peso: 0.8
      },
      definir_meta: {
        tipo: 'definir_meta',
        palavrasChave: [
          'meta', 'objetivo', 'limite', 'orcamento', 'orçamento', 'teto', 'maximo', 'máximo'
        ],
        padroes: [
          /(?:definir|criar|estabelecer|colocar)\s+(?:uma\s+)?meta/i,
          /(?:minha|nova)\s+meta\s+(?:e|é|de)/i,
          /limite\s+(?:de\s+)?(?:gastos|despesas)/i,
          /orcamento\s+(?:mensal|de)/i,
          /(?:quero|vou)\s+(?:gastar\s+)?(?:no\s+)?maximo/i,
          /nao\s+(?:posso|quero)\s+passar\s+de/i
        ],
        peso: 0.8
      },
      lembrete: {
        tipo: 'lembrete',
        palavrasChave: [
          'lembrete', 'lembrar', 'avisar', 'notificar', 'alarme', 'alerta', 'agenda', 'agendar'
        ],
        padroes: [
          /(?:criar|definir|adicionar|colocar)\s+(?:um\s+)?lembrete/i,
          /(?:me\s+)?lembrar?\s+(?:de|quando|no)/i,
          /(?:avisar|notificar)\s+(?:quando|sobre)/i,
          /(?:agendar|agenda)\s+(?:para|pra)/i,
          /(?:nao|não)\s+(?:deixa|deixe)\s+(?:eu\s+)?esquecer/i
        ],
        peso: 0.8
      },
      cadastrar_recorrente: {
        tipo: 'cadastrar_recorrente',
        palavrasChave: [
          'recorrente', 'recorrência', 'conta fixa', 'todo mes', 'todo mês', 'mensal', 'mensalidade',
          'assinatura', 'debito automatico', 'débito automático', 'fixa', 'fixo', 'sempre', 'repetir'
        ],
        padroes: [
          /(?:cadastrar|criar|adicionar)\s+(?:conta|despesa|gasto)?\s*(?:fixa?|recorrente|mensal)/i,
          /(?:todo|toda)\s+(?:mes|mês)\s+(?:pago|gasto|tenho)/i,
          /(?:despesa|conta|gasto)\s+(?:fixa?|mensal|recorrente)/i,
          /(?:criar|adicionar)\s+recorren(?:te|cia|ência)/i,
          /(?:todo\s+)?dia\s+\d+\s+(?:pago|tenho|vence)/i
        ],
        peso: 0.85
      },
      agradecimento: {
        tipo: 'agradecimento',
        palavrasChave: [
          'obrigado', 'obrigada', 'valeu', 'thanks', 'vlw', 'tmj', 'grato', 'grata',
          'muito obrigado', 'muito obrigada', 'agradeço', 'agradecido', 'agradecida'
        ],
        padroes: [
          /^(?:obrigad[oa]|valeu|thanks|vlw|tmj|grat[oa])\s*[!?.]*$/i,
          /^(?:muito\s+)?obrigad[oa]\s*[!?.]*$/i,
          /^(?:agradeço|agradecid[oa])\s*[!?.]*$/i
        ],
        peso: 0.5
      },
      confirmacao: {
        tipo: 'confirmacao',
        palavrasChave: [
          'sim', 'ok', 'okay', 'confirma', 'confirmo', 'isso', 'isso mesmo', 'exato',
          'correto', 'certo', 'pode', 'manda', 'bora', 'vai', 'beleza', 'fechou', 'show'
        ],
        padroes: [
          /^(?:sim|ok|okay|s)\s*[!?.]*$/i,
          /^(?:isso|isso\s+mesmo|exato|correto|certo)\s*[!?.]*$/i,
          /^(?:pode|manda|bora|vai|beleza|fechou|show)\s*[!?.]*$/i,
          /^(?:confirma|confirmo|confirmado)\s*[!?.]*$/i
        ],
        peso: 0.6
      },
      negacao: {
        tipo: 'negacao',
        palavrasChave: [
          'nao', 'não', 'negativo', 'errado', 'cancela', 'cancelo', 'para', 'espera',
          'nope', 'n', 'nega', 'deixa'
        ],
        padroes: [
          /^(?:nao|não|n|negativo|nope)\s*[!?.]*$/i,
          /^(?:errado|errada|incorreto)\s*[!?.]*$/i,
          /^(?:cancela|cancelo|cancelar|para)\s*[!?.]*$/i,
          /^(?:deixa|deixa\s+pra\s+la|esquece)\s*[!?.]*$/i
        ],
        peso: 0.6
      }
    };
  }

  reconhecer(texto) {
    const textoNorm = texto.toLowerCase();
    let melhorMatch = null;
    let maiorPontuacao = 0;

    for (const [key, intencao] of Object.entries(this.intencoes)) {
      let pontuacao = 0;
      
      const palavrasEncontradas = intencao.palavrasChave.filter(p => 
        textoNorm.includes(p.toLowerCase())
      );
      pontuacao += (palavrasEncontradas.length / intencao.palavrasChave.length) * 0.5;

      for (const padrao of intencao.padroes) {
        if (padrao.test(texto)) {
          pontuacao += 0.5;
          break;
        }
      }

      pontuacao *= intencao.peso;

      if (pontuacao > maiorPontuacao) {
        maiorPontuacao = pontuacao;
        melhorMatch = {
          tipo: intencao.tipo,
          confianca: Math.min(pontuacao, 1.0),
          palavrasChave: palavrasEncontradas
        };
      }
    }

    console.log(`🎯 Intenção detectada: ${melhorMatch?.tipo || 'nenhuma'} (confiança: ${maiorPontuacao.toFixed(2)})`);
    
    return melhorMatch;
  }

  calcularSimilaridade(texto1, texto2) {
    const tokens1 = new Set(texto1.split(/\s+/));
    const tokens2 = new Set(texto2.split(/\s+/));
    
    const intersecao = new Set([...tokens1].filter(x => tokens2.has(x)));
    const uniao = new Set([...tokens1, ...tokens2]);
    
    return intersecao.size / uniao.size;
  }
}

module.exports = IntentRecognizer;
