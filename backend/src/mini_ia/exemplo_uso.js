const miniIA = require('./index');

console.log('='.repeat(60));
console.log('🤖 EXEMPLOS DE USO DA MINI IA');
console.log('='.repeat(60));
console.log('');

const exemplos = [
  'gastei 50 reais no mercado hoje',
  'recebi 2500 de salário',
  'quanto gastei esse mês',
  'listar minhas transações',
  'consulta cliente 12918291',
  'quanto tenho de saldo',
  'paguei 150 na academia',
  'transferir 100 do nubank para itau',
  'criar categoria vestuário',
  'gastos com alimentação semana passada',
  'me mostra o relatório mensal',
  'oi',
  'ajuda',
  'frase que nao faz sentido blablabla xyz'
];

console.log('Testando interpretações:');
console.log('-'.repeat(60));

exemplos.forEach((texto, index) => {
  console.log(`\n📝 Exemplo ${index + 1}: "${texto}"`);
  const resultado = miniIA.interpretar(texto);
  console.log('📤 Resultado:', JSON.stringify(resultado, null, 2));
  console.log('-'.repeat(60));
});

console.log('\n✅ Testes concluídos!');
console.log('='.repeat(60));
