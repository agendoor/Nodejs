const { testarInterpretacao } = require('./index');

const frasesParaTestar = [
  "paguei meu ajudante 50 reais",
  "dei 100 reais pro ajudante",
  "paguei a diarista 150 reais",
  "paguei 200 reais pra faxineira",
  "dei pro pedreiro 300 reais",
  "mandei pix de 80 reais pro jardineiro",
  "acertei o eletricista 250 reais",
  "quitei o encanador 180 reais",
  "paguei o pintor 400 reais hoje",
  "dei 60 reais pro cuidador",
  "paguei minha babá 120 reais",
  "paguei o tecnico do ar 150 reais",
  "gastei 50 reais no mercado",
  "comprei 30 reais de gasolina",
  "paguei 100 reais de uber",
  "recebi 5000 reais de salario",
  "ganhei 200 reais de freelance",
  "gastei 80 reais no ifood",
  "quanto tenho de saldo",
  "quanto gastei esse mes",
  "mostrar minhas transacoes",
  "oi",
  "ajuda"
];

console.log('\n🧪 INICIANDO TESTES DA MINI IA APRIMORADA\n');
console.log('=' .repeat(60));

testarInterpretacao(frasesParaTestar);

console.log('\n✅ Testes concluídos!');
