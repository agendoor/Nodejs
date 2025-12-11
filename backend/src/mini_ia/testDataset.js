const testDataset = {
  frasesCurtas: [
    { texto: 'gastei 50 reais', esperado: { acao: 'adicionar_transacao', tipo: 'despesa', valor: 50 } },
    { texto: 'paguei 100', esperado: { acao: 'adicionar_transacao', tipo: 'despesa', valor: 100 } },
    { texto: 'recebi 500', esperado: { acao: 'adicionar_transacao', tipo: 'receita', valor: 500 } },
    { texto: 'comprei comida', esperado: { acao: 'adicionar_transacao', tipo: 'despesa', categoria: 'alimentacao' } },
    { texto: 'quanto tenho', esperado: { acao: 'consultar_saldo' } },
    { texto: 'meu saldo', esperado: { acao: 'consultar_saldo' } },
    { texto: 'gastei quanto', esperado: { acao: 'consultar_gastos' } },
    { texto: 'oi', esperado: { acao: 'saudacao' } },
    { texto: 'bom dia', esperado: { acao: 'saudacao' } },
    { texto: 'ajuda', esperado: { acao: 'mostrar_ajuda' } },
    { texto: 'obrigado', esperado: { acao: 'agradecimento' } },
    { texto: 'sim', esperado: { acao: 'confirmacao' } },
    { texto: 'nao', esperado: { acao: 'negacao' } },
    { texto: 'uber 25', esperado: { acao: 'adicionar_transacao', categoria: 'transporte', valor: 25 } },
    { texto: 'mercado 200', esperado: { acao: 'adicionar_transacao', categoria: 'mercado', valor: 200 } },
    { texto: 'ifood 35', esperado: { acao: 'adicionar_transacao', categoria: 'alimentacao', valor: 35 } },
    { texto: 'netflix 55', esperado: { acao: 'adicionar_transacao', categoria: 'lazer', valor: 55 } },
    { texto: 'salario 3000', esperado: { acao: 'adicionar_transacao', tipo: 'receita', valor: 3000 } },
    { texto: 'aluguel 1500', esperado: { acao: 'adicionar_transacao', categoria: 'moradia', valor: 1500 } },
    { texto: 'luz 150', esperado: { acao: 'adicionar_transacao', categoria: 'moradia', valor: 150 } }
  ],

  frasesMedias: [
    { texto: 'gastei 50 reais no mercado', esperado: { acao: 'adicionar_transacao', tipo: 'despesa', valor: 50, categoria: 'mercado' } },
    { texto: 'paguei 100 de uber ontem', esperado: { acao: 'adicionar_transacao', valor: 100, categoria: 'transporte' } },
    { texto: 'recebi meu salario de 3000', esperado: { acao: 'adicionar_transacao', tipo: 'receita', valor: 3000, categoria: 'salario' } },
    { texto: 'paguei meu ajudante 80 reais', esperado: { acao: 'adicionar_transacao', categoria: 'servicos', subcategoria: 'ajudante', valor: 80 } },
    { texto: 'dei 150 pra diarista', esperado: { acao: 'adicionar_transacao', categoria: 'servicos', subcategoria: 'diarista', valor: 150 } },
    { texto: 'quanto gastei esse mes', esperado: { acao: 'consultar_gastos', periodo: 'mes_atual' } },
    { texto: 'quanto gastei com uber', esperado: { acao: 'consultar_gastos', categoria: 'transporte' } },
    { texto: 'minhas receitas do mes', esperado: { acao: 'consultar_receitas', periodo: 'mes_atual' } },
    { texto: 'transferir 200 do nubank para inter', esperado: { acao: 'transferir', valor: 200 } },
    { texto: 'paguei conta de luz 180', esperado: { acao: 'adicionar_transacao', categoria: 'moradia', valor: 180 } },
    { texto: 'comprei roupa 250 reais', esperado: { acao: 'adicionar_transacao', categoria: 'roupas', valor: 250 } },
    { texto: 'almoco no restaurante 45', esperado: { acao: 'adicionar_transacao', categoria: 'alimentacao', valor: 45 } },
    { texto: 'farmacia remedios 89', esperado: { acao: 'adicionar_transacao', categoria: 'saude', valor: 89 } },
    { texto: 'gasolina 200 reais', esperado: { acao: 'adicionar_transacao', categoria: 'transporte', valor: 200 } },
    { texto: 'academia mensalidade 100', esperado: { acao: 'adicionar_transacao', categoria: 'academia', valor: 100 } },
    { texto: 'paguei o pedreiro 300', esperado: { acao: 'adicionar_transacao', categoria: 'servicos', subcategoria: 'pedreiro', valor: 300 } },
    { texto: 'mandei pix de 50 pro jardineiro', esperado: { acao: 'adicionar_transacao', categoria: 'servicos', subcategoria: 'jardineiro', valor: 50 } },
    { texto: 'acertei a diarista 200', esperado: { acao: 'adicionar_transacao', categoria: 'servicos', subcategoria: 'diarista', valor: 200 } },
    { texto: 'paguei o eletricista 180', esperado: { acao: 'adicionar_transacao', categoria: 'servicos', subcategoria: 'eletricista', valor: 180 } },
    { texto: 'dei 100 pro porteiro', esperado: { acao: 'adicionar_transacao', categoria: 'servicos', subcategoria: 'porteiro', valor: 100 } }
  ],

  frasesLongas: [
    { 
      texto: 'ontem eu gastei 150 reais no supermercado comprando coisas pro mes', 
      esperado: { acao: 'adicionar_transacao', valor: 150, categoria: 'mercado' } 
    },
    { 
      texto: 'recebi um pagamento de um cliente no valor de 2500 reais hoje de manha', 
      esperado: { acao: 'adicionar_transacao', tipo: 'receita', valor: 2500 } 
    },
    { 
      texto: 'paguei a conta de luz que veio cara esse mes, 280 reais', 
      esperado: { acao: 'adicionar_transacao', categoria: 'moradia', valor: 280 } 
    },
    { 
      texto: 'fui no shopping e acabei gastando 500 reais em roupas novas', 
      esperado: { acao: 'adicionar_transacao', categoria: 'roupas', valor: 500 } 
    },
    { 
      texto: 'meu salario caiu hoje, eram 4500 mas com descontos veio 3800', 
      esperado: { acao: 'adicionar_transacao', tipo: 'receita', valor: 3800 } 
    },
    { 
      texto: 'quanto eu gastei com transporte nos ultimos 7 dias', 
      esperado: { acao: 'consultar_gastos', categoria: 'transporte' } 
    },
    { 
      texto: 'preciso ver um resumo das minhas financas desse mes', 
      esperado: { acao: 'gerar_relatorio', periodo: 'mes_atual' } 
    },
    { 
      texto: 'paguei o cara que veio arrumar o encanamento, cobrou 350', 
      esperado: { acao: 'adicionar_transacao', categoria: 'servicos', subcategoria: 'encanador', valor: 350 } 
    },
    { 
      texto: 'dei 200 reais pro meu ajudante que trabalhou comigo sabado', 
      esperado: { acao: 'adicionar_transacao', categoria: 'servicos', subcategoria: 'ajudante', valor: 200 } 
    },
    { 
      texto: 'a diarista veio hoje e paguei ela 180, como sempre', 
      esperado: { acao: 'adicionar_transacao', categoria: 'servicos', subcategoria: 'diarista', valor: 180 } 
    },
    { 
      texto: 'semana passada paguei dois caras pra arrumar meu telhado, 150 cada', 
      esperado: { acao: 'adicionar_transacoes_multiplas', quantidade: 2, valorUnitario: 150 } 
    },
    { 
      texto: 'comprei almoco pra equipe toda, 5 pessoas, 35 reais cada', 
      esperado: { acao: 'adicionar_transacoes_multiplas', quantidade: 5, valorUnitario: 35 } 
    },
    { 
      texto: 'paguei 3 parcelas do cartao de 100 reais cada uma', 
      esperado: { acao: 'adicionar_transacoes_multiplas', quantidade: 3, valorUnitario: 100 } 
    },
    { 
      texto: 'quero ver quanto gastei com alimentacao desde o inicio do mes', 
      esperado: { acao: 'consultar_gastos', categoria: 'alimentacao', periodo: 'mes_atual' } 
    },
    { 
      texto: 'me mostra todas as transacoes que fiz ontem', 
      esperado: { acao: 'listar_transacoes', periodo: 'ontem' } 
    }
  ],

  frasesGirias: [
    { texto: 'torrei 100 conto no bar', esperado: { acao: 'adicionar_transacao', valor: 100, categoria: 'lazer' } },
    { texto: 'rasgando 50 pila de uber', esperado: { acao: 'adicionar_transacao', valor: 50, categoria: 'transporte' } },
    { texto: 'caiu uma grana de 500 mango', esperado: { acao: 'adicionar_transacao', tipo: 'receita', valor: 500 } },
    { texto: 'botei 200 pratas no mercado', esperado: { acao: 'adicionar_transacao', valor: 200, categoria: 'mercado' } },
    { texto: 'dei um trocado pro mano que me ajudou', esperado: { acao: 'adicionar_transacao', categoria: 'servicos' } },
    { texto: 'soltei 80 pau de ifood', esperado: { acao: 'adicionar_transacao', valor: 80, categoria: 'alimentacao' } },
    { texto: 'larguei 150 no role', esperado: { acao: 'adicionar_transacao', valor: 150, categoria: 'lazer' } },
    { texto: 'dei uma bufunfa pro tiozinho do carro', esperado: { acao: 'adicionar_transacao', categoria: 'servicos' } },
    { texto: 'paguei a moca da faxina 200', esperado: { acao: 'adicionar_transacao', categoria: 'servicos', subcategoria: 'diarista', valor: 200 } },
    { texto: 'mandei pro roxinho 500', esperado: { acao: 'adicionar_transacao', conta: 'nubank', valor: 500 } },
    { texto: 'gastei uns 50 na padoca', esperado: { acao: 'adicionar_transacao', valor: 50, categoria: 'alimentacao' } },
    { texto: 'paguei uns 100 conto pro cara do trampo', esperado: { acao: 'adicionar_transacao', valor: 100 } },
    { texto: 'recebi do trampo 3k', esperado: { acao: 'adicionar_transacao', tipo: 'receita', valor: 3000 } },
    { texto: 'almoco no rango de 25', esperado: { acao: 'adicionar_transacao', valor: 25, categoria: 'alimentacao' } },
    { texto: 'soltei 300 de boia pro mes', esperado: { acao: 'adicionar_transacao', valor: 300, categoria: 'alimentacao' } }
  ],

  frasesAmbiguas: [
    { texto: 'uns 150 cada pro cara do telhado', esperado: { aproximado: true, valor: 150, categoria: 'servicos' } },
    { texto: 'acho que foi 80 reais', esperado: { aproximado: true, valor: 80 } },
    { texto: 'deve ter sido uns 200', esperado: { aproximado: true, valor: 200 } },
    { texto: 'mais ou menos 50 de uber', esperado: { aproximado: true, valor: 50, categoria: 'transporte' } },
    { texto: 'por ai de 100 reais', esperado: { aproximado: true, valor: 100 } },
    { texto: '50 e pouco de mercado', esperado: { aproximado: true, valor: 50, categoria: 'mercado' } },
    { texto: 'quase 200 de gasolina', esperado: { aproximado: true, valor: 200, categoria: 'transporte' } },
    { texto: 'nao lembro o valor mas foi no mercado', esperado: { valorDesconhecido: true, categoria: 'mercado' } },
    { texto: 'e 200 pra conta', esperado: { usarContexto: true, valor: 200 } },
    { texto: 'mais 50', esperado: { usarContexto: true, valor: 50 } },
    { texto: 'o mesmo de ontem', esperado: { usarContexto: true, referencia: 'ontem' } },
    { texto: 'igual', esperado: { usarContexto: true, referencia: 'ultimo' } },
    { texto: 'de novo', esperado: { usarContexto: true, referencia: 'repetir' } }
  ],

  frasesComplexas: [
    { 
      texto: 'mano, semana passada paguei dois caras pra arrumar meu telhado, acho que e servico ne? deve ter sido uns 150 cada, coloca ai',
      esperado: { 
        acao: 'adicionar_transacoes_multiplas', 
        quantidade: 2, 
        valorUnitario: 150, 
        categoria: 'servicos',
        aproximado: true 
      } 
    },
    { 
      texto: 'entao tipo assim, gastei uma grana la no shopping, comprei umas roupas e almocei, acho que foi uns 300 no total',
      esperado: { 
        acao: 'adicionar_transacao', 
        valor: 300, 
        aproximado: true 
      } 
    },
    { 
      texto: 'cara, a diarista veio hoje e ontem tambem, paguei 150 cada dia, bota ai como servico',
      esperado: { 
        acao: 'adicionar_transacoes_multiplas', 
        quantidade: 2, 
        valorUnitario: 150, 
        categoria: 'servicos', 
        subcategoria: 'diarista' 
      } 
    },
    { 
      texto: 'paguei umas contas hoje, luz de 180, agua de 80 e internet de 100',
      esperado: { 
        acao: 'adicionar_transacoes_multiplas', 
        quantidade: 3, 
        categoria: 'moradia' 
      } 
    },
    { 
      texto: 'fiz um pix de 500 pro meu ajudante que ta me ajudando na obra, e tambem dei 100 pro pedreiro que veio dar uma olhada',
      esperado: { 
        acao: 'adicionar_transacoes_multiplas', 
        quantidade: 2, 
        categoria: 'servicos' 
      } 
    }
  ],

  respostasContexto: [
    { texto: 'e mais 100', contextoNecessario: true, esperado: { usarUltimo: true, valor: 100 } },
    { texto: 'isso mesmo', contextoNecessario: true, esperado: { confirmacao: true } },
    { texto: 'nao, era 150', contextoNecessario: true, esperado: { correcao: true, valor: 150 } },
    { texto: 'na verdade foi 200', contextoNecessario: true, esperado: { correcao: true, valor: 200 } },
    { texto: 'pode confirmar', contextoNecessario: true, esperado: { confirmacao: true } },
    { texto: 'cancela', contextoNecessario: true, esperado: { cancelamento: true } },
    { texto: 'esquece', contextoNecessario: true, esperado: { cancelamento: true } }
  ]
};

function executarTestes(pipeline, opcoes = {}) {
  const resultados = {
    total: 0,
    acertos: 0,
    erros: [],
    porCategoria: {}
  };

  const categorias = opcoes.categorias || Object.keys(testDataset);

  for (const categoria of categorias) {
    if (!testDataset[categoria]) continue;

    resultados.porCategoria[categoria] = { total: 0, acertos: 0, erros: [] };

    for (const teste of testDataset[categoria]) {
      resultados.total++;
      resultados.porCategoria[categoria].total++;

      try {
        const resultado = pipeline.processar ? 
          pipeline.processar(teste.texto, {}) : 
          pipeline.interpretar(teste.texto);

        const passou = validarResultado(resultado, teste.esperado);

        if (passou) {
          resultados.acertos++;
          resultados.porCategoria[categoria].acertos++;
        } else {
          const erro = {
            texto: teste.texto,
            esperado: teste.esperado,
            obtido: resultado
          };
          resultados.erros.push(erro);
          resultados.porCategoria[categoria].erros.push(erro);
        }
      } catch (error) {
        const erro = {
          texto: teste.texto,
          esperado: teste.esperado,
          erro: error.message
        };
        resultados.erros.push(erro);
        resultados.porCategoria[categoria].erros.push(erro);
      }
    }
  }

  resultados.percentualAcerto = Math.round((resultados.acertos / resultados.total) * 100);

  return resultados;
}

function validarResultado(resultado, esperado) {
  if (!resultado) return false;

  if (esperado.acao && resultado.acao !== esperado.acao) {
    if (resultado.acao !== 'adicionar_transacoes_multiplas' || esperado.acao !== 'adicionar_transacao') {
      return false;
    }
  }

  if (esperado.valor && resultado.parametros?.valor !== esperado.valor) {
    const diff = Math.abs((resultado.parametros?.valor || 0) - esperado.valor);
    if (diff > esperado.valor * 0.1) return false;
  }

  if (esperado.categoria && resultado.parametros?.categoria !== esperado.categoria) {
    return false;
  }

  if (esperado.subcategoria && resultado.parametros?.subcategoria !== esperado.subcategoria) {
    return false;
  }

  if (esperado.tipo && resultado.parametros?.tipo_transacao !== esperado.tipo) {
    return false;
  }

  return true;
}

function gerarRelatorio(resultados) {
  console.log('\n' + '='.repeat(60));
  console.log('📊 RELATÓRIO DE TESTES DA MINI IA');
  console.log('='.repeat(60));
  
  console.log(`\n✅ Total: ${resultados.acertos}/${resultados.total} (${resultados.percentualAcerto}%)`);
  
  console.log('\n📁 Por categoria:');
  for (const [cat, dados] of Object.entries(resultados.porCategoria)) {
    const pct = Math.round((dados.acertos / dados.total) * 100);
    const emoji = pct >= 80 ? '✅' : pct >= 60 ? '⚠️' : '❌';
    console.log(`   ${emoji} ${cat}: ${dados.acertos}/${dados.total} (${pct}%)`);
  }

  if (resultados.erros.length > 0) {
    console.log('\n❌ Erros (primeiros 10):');
    for (const erro of resultados.erros.slice(0, 10)) {
      console.log(`   - "${erro.texto}"`);
      console.log(`     Esperado: ${JSON.stringify(erro.esperado)}`);
      console.log(`     Obtido: ${JSON.stringify(erro.obtido?.acao || erro.erro)}`);
    }
  }

  console.log('\n' + '='.repeat(60));
}

module.exports = {
  testDataset,
  executarTestes,
  validarResultado,
  gerarRelatorio
};
