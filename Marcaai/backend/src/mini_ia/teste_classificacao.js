const IntentRecognizer = require('./intentRecognizer');
const EntityExtractor = require('./entityExtractor');
const ActionMapper = require('./actionMapper');

const intentRecognizer = new IntentRecognizer();
const entityExtractor = new EntityExtractor();
const actionMapper = new ActionMapper();

function testar(frase) {
  console.log('\n' + '='.repeat(60));
  console.log(`📝 Frase: "${frase}"`);
  console.log('='.repeat(60));
  
  const intencao = intentRecognizer.reconhecer(frase);
  console.log(`\n🎯 Intenção: ${intencao?.tipo || 'não identificada'}`);
  
  const entidades = entityExtractor.extrair(frase, intencao?.tipo);
  console.log(`\n📦 Entidades:`, JSON.stringify(entidades, null, 2));
  
  const acao = actionMapper.mapear(intencao, entidades);
  console.log(`\n🚀 Ação mapeada:`, JSON.stringify(acao, null, 2));
  
  const tipoTransacao = entidades.tipo_transacao || acao.parametros?.tipo_transacao;
  console.log(`\n✅ TIPO TRANSAÇÃO FINAL: ${tipoTransacao?.toUpperCase() || 'NÃO DEFINIDO'}`);
  
  return {
    frase,
    tipoTransacao,
    categoria: entidades.categoria,
    valor: entidades.valor
  };
}

console.log('\n🧪 TESTES DE CLASSIFICAÇÃO RECEITA vs DESPESA\n');

const frasesReceita = [
  'caiu meu VA de 600',
  'recebi meu salário 3500',
  'entrou 1200 do freelance',
  'caiu meu VR de 450',
  'pingou 800 na conta',
  'recebi o PLR de 2000',
  'chegou o décimo terceiro 4500',
  'caiu o salário 5000',
  'recebi um pix de 300',
  'ganhei 150 de cashback',
  'entrou meu vale transporte 200',
  'recebi comissão de 1500',
  'caiu meu bonus 1000'
];

const frasesDespesa = [
  'gastei 50 no mercado',
  'paguei 200 de luz',
  'comprei um lanche 35',
  'paguei a faxineira 150',
  'dei 100 pro ajudante',
  'mandei pix de 80',
  'netflix 55,90',
  'spotify 21,90',
  'uber 35',
  'paguei aluguel 1500',
  'caiu a fatura do cartão 500',
  'caiu a conta de luz 200',
  'caiu o boleto 150'
];

console.log('\n📊 RESULTADOS DOS TESTES:\n');

let acertosReceita = 0;
let errosReceita = 0;

console.log('\n--- FRASES QUE DEVEM SER RECEITA ---');
for (const frase of frasesReceita) {
  const resultado = testar(frase);
  if (resultado.tipoTransacao === 'receita') {
    acertosReceita++;
    console.log('✅ CORRETO: Classificado como RECEITA');
  } else {
    errosReceita++;
    console.log(`❌ ERRO: Classificado como ${resultado.tipoTransacao} (deveria ser RECEITA)`);
  }
}

let acertosDespesa = 0;
let errosDespesa = 0;

console.log('\n--- FRASES QUE DEVEM SER DESPESA ---');
for (const frase of frasesDespesa) {
  const resultado = testar(frase);
  if (resultado.tipoTransacao === 'despesa') {
    acertosDespesa++;
    console.log('✅ CORRETO: Classificado como DESPESA');
  } else {
    errosDespesa++;
    console.log(`❌ ERRO: Classificado como ${resultado.tipoTransacao} (deveria ser DESPESA)`);
  }
}

console.log('\n' + '='.repeat(60));
console.log('📊 RESUMO FINAL');
console.log('='.repeat(60));
console.log(`\nReceitas: ${acertosReceita}/${frasesReceita.length} corretas (${Math.round(acertosReceita/frasesReceita.length*100)}%)`);
console.log(`Despesas: ${acertosDespesa}/${frasesDespesa.length} corretas (${Math.round(acertosDespesa/frasesDespesa.length*100)}%)`);
console.log(`\nTotal: ${acertosReceita + acertosDespesa}/${frasesReceita.length + frasesDespesa.length} corretas`);
console.log(`Taxa de acerto: ${Math.round((acertosReceita + acertosDespesa)/(frasesReceita.length + frasesDespesa.length)*100)}%`);
