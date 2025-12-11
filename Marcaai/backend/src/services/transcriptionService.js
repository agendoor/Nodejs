const { createClient } = require('@deepgram/sdk');
const axios = require('axios');

class TranscriptionService {
  constructor() {
    this.deepgramApiKey = process.env.DEEPGRAM_API_KEY;
    
    if (!this.deepgramApiKey) {
      console.warn('⚠️ DEEPGRAM_API_KEY não encontrada. Configure via Secrets do Replit.');
    }

    this.incomeKeywords = [
      // Verbos de recebimento
      'recebi', 'receber', 'recebendo', 'recebido',
      'ganhei', 'ganhar', 'ganhando', 'ganho', 'ganha',
      'entrei', 'entrando', 'entrou',
      
      // Depósitos e transferências
      'depositaram', 'deposito', 'depósito', 'depositei', 'depositado',
      'transferiram', 'transferência', 'transferencia', 'ted', 'doc',
      'pix recebido', 'pix de', 'recebi pix', 'caiu pix', 'veio pix',
      'transferência recebida', 'transferencia recebida',
      
      // Salário e renda fixa
      'salário', 'salario', 'salários', 'salarios',
      'provento', 'proventos', 'contracheque', 'holerite',
      'pagamento', 'pagaram', 'me pagaram', 'pago',
      'adiantamento', 'vale', 'vale salarial',
      '13º', '13', 'décimo terceiro', 'decimo terceiro',
      'férias', 'ferias', 'rescisão', 'rescisao',
      'fgts', 'seguro desemprego',
      
      // Bônus e prêmios
      'bônus', 'bonus', 'bonificação', 'bonificacao',
      'prêmio', 'premio', 'premiação', 'premiacao',
      'gratificação', 'gratificacao', 'gorjeta',
      'participação nos lucros', 'plr',
      
      // Renda e rendimentos
      'renda', 'rendimento', 'rendimentos',
      'lucro', 'lucros', 'retorno',
      'juros', 'dividendo', 'dividendos',
      'rendeu', 'rendendo',
      
      // Comissões e trabalho
      'comissão', 'comissao', 'comissões', 'comissoes',
      'freelance', 'freela', 'job', 'projeto pago', 'bico',
      'serviço', 'servico', 'trabalho extra',
      'hora extra', 'horas extras',
      
      // Vendas
      'venda', 'vendi', 'vendas', 'vendendo',
      'negócio', 'negocio', 'faturei', 'faturamento',
      
      // Reembolsos e devoluções
      'restituição', 'restituicao', 'imposto de renda',
      'reembolso', 'reembolsaram', 'reembolsado',
      'devolução', 'devolveram', 'devolvido', 'estorno', 'estornaram',
      'ressarcimento', 'indenização', 'indenizacao',
      
      // Mesada e pensão
      'mesada', 'pensão', 'pensao', 'pensão alimentícia',
      'aposentadoria', 'benefício', 'beneficio', 'auxílio', 'auxilio',
      'bolsa', 'bolsa família', 'bolsa familia',
      
      // Aluguel recebido
      'aluguel recebido', 'recebi aluguel', 'inquilino pagou',
      
      // Expressões gerais de entrada
      'entrou na conta', 'caiu na conta', 'veio na conta',
      'creditado', 'crédito', 'credito',
      'entrada', 'entradas', 'receita', 'receitas',
      'dinheiro extra', 'extra', 'grana extra',
      'sobrou', 'economizei', 'guardei'
    ];

    this.balanceKeywords = [
      'qual meu saldo', 'quanto tenho', 'meu saldo', 'saldo atual',
      'quanto tem na conta', 'quanto sobrou', 'sobrou quanto',
      'quanto falta', 'quanto resta', 'restante'
    ];

    this.listKeywords = [
      'lista', 'listar', 'mostrar', 'mostra', 'ver',
      'transações', 'transacoes', 'transação', 'transacao',
      'gastos', 'despesas', 'receitas', 'movimentações', 'movimentacoes',
      'extrato', 'histórico', 'historico', 'últimas', 'ultimas'
    ];

    this.queryKeywords = [
      'quanto gastei', 'quanto eu gastei', 'quanto paguei',
      'qual foi', 'quais foram', 'me mostra', 'mostra',
      'total de', 'soma de', 'gastos com', 'despesas com',
      'receitas de', 'ganhos de', 'quanto recebi', 'quanto ganhei'
    ];

    this.categoryDatabase = {
      'alimentação': {
        keywords: [
          'mercado', 'supermercado', 'super mercado', 'super', 'mercearia', 'quitanda',
          'feira', 'sacolão', 'sacolao', 'hortifruti', 'açougue', 'acougue', 'padaria',
          'pão', 'pao', 'bakery', 'minimercado', 'mini mercado', 'armazém', 'armazem',
          'empório', 'emporio', 'atacado', 'atacadão', 'atacadao', 'assaí', 'assai',
          'carrefour', 'pão de açúcar', 'pao de acucar', 'supermercado dia', 'mercado dia', 'aldi',
          'café', 'cafe', 'cafeteria', 'lanche', 'lanchonete', 'lanchar',
          'almoço', 'almoco', 'janta', 'jantar', 'refeição', 'refeicao',
          'comida', 'comer', 'comi', 'alimentação', 'alimentacao',
          'restaurante', 'rest', 'rodízio', 'rodizio', 'self service', 'selfservice',
          'pizzaria', 'pizza', 'hamburgueria', 'hambúrguer', 'hamburguer', 'burger',
          'pastelaria', 'pastel', 'salgado', 'salgadinho',
          'sorvete', 'sorveteria', 'açaí', 'acai',
          'ifood', 'i food', 'rappi', 'uber eats', 'ubereats', 'delivery',
          'bebida', 'bebidas', 'refrigerante', 'suco', 'água', 'agua',
          'cerveja', 'vinho', 'bar', 'boteco', 'happy hour',
          'doceria', 'doce', 'doces', 'chocolate', 'bomboniere',
          'marmita', 'marmitex', 'quentinha'
        ],
        subcategories: {
          'supermercado': ['mercado', 'supermercado', 'super mercado', 'super', 'mercearia', 'quitanda', 'minimercado', 'atacado', 'atacadão', 'assaí', 'carrefour', 'extra', 'pão de açúcar'],
          'restaurante': ['restaurante', 'almoço', 'janta', 'jantar', 'rodízio', 'self service', 'refeição'],
          'lanche': ['lanche', 'lanchonete', 'café', 'pastel', 'salgado', 'hambúrguer', 'pizza'],
          'delivery': ['ifood', 'rappi', 'uber eats', 'delivery', 'marmita'],
          'padaria': ['padaria', 'pão', 'pao'],
          'bebidas': ['bebida', 'cerveja', 'vinho', 'bar', 'boteco']
        }
      },
      'transporte': {
        keywords: [
          'uber', 'uberx', 'uber x', '99', 'noventa e nove', '99pop', '99 pop',
          'táxi', 'taxi', 'cabify', 'indriver', 'indrive',
          'ônibus', 'onibus', 'bus', 'metro', 'metrô', 'trem', 'brt', 'vlt',
          'passagem', 'bilhete', 'bilhete único', 'bilhete unico', 'cartão transporte', 'cartao transporte',
          'combustível', 'combustivel', 'gasolina', 'álcool', 'alcool', 'etanol', 'diesel', 'gnv', 'gás', 'gas',
          'posto', 'abasteci', 'abastecer', 'tanque', 'tanquei',
          'estacionamento', 'vaga', 'zona azul', 'rotativo', 'parkimetro', 'parquímetro',
          'pedágio', 'pedagio',
          'manutenção', 'manutencao', 'mecânico', 'mecanico', 'oficina', 'mecânica', 'mecanica',
          'pneu', 'troca de óleo', 'oleo', 'revisão', 'revisao', 'alinhamento', 'balanceamento',
          'seguro carro', 'seguro auto', 'seguro veículo', 'seguro veiculo',
          'ipva', 'licenciamento', 'dpvat', 'multa', 'infração', 'infracao',
          'carro', 'moto', 'bicicleta', 'bike', 'patinete', 'scooter'
        ],
        subcategories: {
          'aplicativo': ['uber', '99', 'táxi', 'cabify', 'indriver'],
          'transporte público': ['ônibus', 'metro', 'trem', 'passagem', 'bilhete'],
          'combustível': ['gasolina', 'álcool', 'diesel', 'gnv', 'posto', 'abasteci'],
          'estacionamento': ['estacionamento', 'vaga', 'zona azul', 'rotativo'],
          'manutenção veículo': ['manutenção', 'mecânico', 'oficina', 'pneu', 'revisão']
        }
      },
      'moradia': {
        keywords: [
          'aluguel', 'alugel', 'rent', 'mensalidade casa', 'mensalidade apartamento',
          'condomínio', 'condominio', 'condo', 'taxa condominial',
          'água', 'agua', 'conta de água', 'conta de agua', 'saneamento', 'copasa', 'sabesp', 'cedae',
          'luz', 'energia', 'conta de luz', 'conta de energia', 'eletricidade', 'cemig', 'cpfl', 'enel', 'light',
          'gás encanado', 'gas encanado', 'gás', 'gas', 'comgás', 'comgas',
          'internet', 'wifi', 'wi-fi', 'banda larga', 'fibra', 'net', 'vivo fibra', 'claro', 'tim', 'oi',
          'tv a cabo', 'tv cabo', 'streaming', 'netflix', 'amazon prime', 'disney', 'hbo', 'globoplay',
          'telefone', 'telefone fixo', 'linha fixa',
          'iptu', 'imposto predial',
          'seguro residencial', 'seguro casa', 'seguro apartamento',
          'móveis', 'moveis', 'mobília', 'mobilia', 'decoração', 'decoracao',
          'eletrodoméstico', 'eletrodomestico', 'geladeira', 'fogão', 'fogao', 'micro-ondas', 'microondas',
          'reforma', 'obra', 'pedreiro', 'encanador', 'eletricista', 'pintor', 'pintura',
          'limpeza', 'faxina', 'diarista', 'empregada', 'doméstica', 'domestica'
        ],
        subcategories: {
          'aluguel': ['aluguel', 'alugel', 'mensalidade casa', 'mensalidade apartamento'],
          'contas': ['água', 'luz', 'energia', 'gás encanado', 'telefone'],
          'internet/tv': ['internet', 'wifi', 'tv a cabo', 'streaming', 'netflix'],
          'condomínio': ['condomínio', 'taxa condominial'],
          'manutenção': ['reforma', 'pedreiro', 'encanador', 'eletricista', 'pintor']
        }
      },
      'saúde': {
        keywords: [
          'farmácia', 'farmacia', 'drogaria', 'droga', 'remédio', 'remedio', 'medicamento', 'medicação', 'medicacao',
          'médico', 'medico', 'consulta', 'doutor', 'doutora', 'dr', 'dra',
          'dentista', 'odonto', 'odontologia', 'dente', 'dentes',
          'hospital', 'pronto socorro', 'emergência', 'emergencia', 'upa', 'ubs',
          'exame', 'exames', 'laboratório', 'laboratorio', 'lab',
          'clínica', 'clinica', 'consultório', 'consultorio',
          'fisioterapia', 'fisio', 'acupuntura', 'quiropraxia',
          'psicólogo', 'psicologo', 'psicóloga', 'psicologa', 'terapia', 'psiquiatra',
          'oftalmologista', 'oculista', 'óculos', 'oculos', 'lente', 'lentes',
          'ortopedista', 'cardiologista', 'dermatologista', 'ginecologista', 'urologista',
          'plano de saúde', 'plano de saude', 'unimed', 'amil', 'bradesco saúde', 'sulamerica',
          'academia', 'musculação', 'musculacao', 'crossfit', 'pilates', 'yoga', 'natação', 'natacao',
          'nutricionista', 'nutri', 'dieta',
          'vacina', 'vacinação', 'vacinacao'
        ],
        subcategories: {
          'farmácia': ['farmácia', 'drogaria', 'remédio', 'medicamento'],
          'consulta médica': ['médico', 'consulta', 'doutor', 'clínica'],
          'dentista': ['dentista', 'odonto', 'dente'],
          'exames': ['exame', 'laboratório', 'lab'],
          'plano de saúde': ['plano de saúde', 'unimed', 'amil'],
          'academia': ['academia', 'musculação', 'crossfit', 'pilates']
        }
      },
      'educação': {
        keywords: [
          'escola', 'colégio', 'colegio', 'ensino', 'matrícula', 'matricula',
          'faculdade', 'universidade', 'uni', 'graduação', 'graduacao', 'pós', 'pos', 'mestrado', 'doutorado',
          'curso', 'cursos', 'aula', 'aulas', 'professor', 'professora',
          'livro', 'livros', 'apostila', 'material escolar', 'material didático', 'material didatico',
          'caderno', 'lápis', 'lapis', 'caneta', 'mochila', 'uniforme',
          'mensalidade escolar', 'mensalidade faculdade',
          'inglês', 'ingles', 'espanhol', 'francês', 'frances', 'idiomas', 'wizard', 'fisk', 'ccaa', 'cultura inglesa',
          'música', 'musica', 'violão', 'violao', 'piano', 'guitarra', 'instrumento',
          'alura', 'udemy', 'coursera', 'hotmart', 'curso online'
        ],
        subcategories: {
          'escola': ['escola', 'colégio', 'matrícula', 'uniforme'],
          'faculdade': ['faculdade', 'universidade', 'graduação', 'pós'],
          'cursos': ['curso', 'aula', 'inglês', 'idiomas'],
          'material': ['livro', 'apostila', 'material escolar', 'caderno']
        }
      },
      'lazer': {
        keywords: [
          'cinema', 'filme', 'ingresso', 'pipoca',
          'teatro', 'peça', 'peca', 'show', 'concert', 'concerto',
          'viagem', 'viagens', 'hotel', 'pousada', 'airbnb', 'hospedagem',
          'passagem aérea', 'passagem aerea', 'avião', 'aviao', 'voo',
          'praia', 'piscina', 'clube', 'parque', 'zoológico', 'zoologico',
          'shopping', 'passeio', 'lazer', 'diversão', 'diversao', 'entretenimento',
          'game', 'games', 'jogo', 'jogos', 'playstation', 'ps4', 'ps5', 'xbox', 'nintendo', 'steam',
          'spotify', 'deezer', 'apple music',
          'festa', 'balada', 'boate', 'aniversário', 'aniversario', 'comemoração', 'comemoracao',
          'presente', 'presentes', 'gift'
        ],
        subcategories: {
          'cinema/teatro': ['cinema', 'filme', 'teatro', 'show'],
          'viagem': ['viagem', 'hotel', 'pousada', 'airbnb', 'passagem aérea'],
          'passeios': ['praia', 'parque', 'shopping', 'passeio'],
          'games': ['game', 'jogo', 'playstation', 'xbox', 'steam'],
          'festas': ['festa', 'aniversário', 'comemoração']
        }
      },
      'vestuário': {
        keywords: [
          'roupa', 'roupas', 'vestimenta', 'vestuário', 'vestuario',
          'camisa', 'camiseta', 'blusa', 'calça', 'calca', 'jeans', 'shorts', 'bermuda',
          'vestido', 'saia', 'meia', 'meias', 'cueca', 'calcinha', 'lingerie',
          'sapato', 'sapatos', 'tênis', 'tenis', 'sandália', 'sandalia', 'chinelo', 'bota',
          'casaco', 'jaqueta', 'moletom', 'blusa de frio', 'agasalho',
          'acessório', 'acessorio', 'bolsa', 'carteira', 'cinto', 'relógio', 'relogio',
          'óculos de sol', 'oculos de sol', 'chapéu', 'chapeu', 'boné', 'bone',
          'joalheria', 'jóia', 'joia', 'anel', 'brinco', 'colar', 'pulseira',
          'costureira', 'alfaiate', 'ajuste', 'conserto roupa',
          'loja de roupa', 'renner', 'riachuelo', 'c&a', 'marisa', 'zara', 'hering'
        ],
        subcategories: {
          'roupas': ['roupa', 'camisa', 'calça', 'vestido', 'shorts'],
          'calçados': ['sapato', 'tênis', 'sandália', 'chinelo', 'bota'],
          'acessórios': ['bolsa', 'carteira', 'cinto', 'relógio', 'óculos']
        }
      },
      'beleza': {
        keywords: [
          'salão', 'salao', 'cabeleireiro', 'cabeleireira', 'corte', 'cabelo',
          'manicure', 'pedicure', 'unha', 'unhas', 'esmalte',
          'maquiagem', 'makeup', 'make', 'cosmético', 'cosmetico', 'cosméticos', 'cosmeticos',
          'perfume', 'perfumes', 'fragrância', 'fragrancia',
          'creme', 'hidratante', 'protetor solar', 'shampoo', 'condicionador',
          'barbeiro', 'barbearia', 'barba',
          'depilação', 'depilacao', 'laser', 'estética', 'estetica',
          'spa', 'massagem', 'relaxamento',
          'boticário', 'boticario', 'natura', 'avon', 'mary kay', 'sephora'
        ],
        subcategories: {
          'cabelo': ['salão', 'cabeleireiro', 'corte', 'cabelo', 'barbeiro'],
          'unhas': ['manicure', 'pedicure', 'unha', 'esmalte'],
          'cosméticos': ['maquiagem', 'perfume', 'creme', 'cosmético']
        }
      },
      'pet': {
        keywords: [
          'pet', 'pets', 'animal', 'animais', 'bichinho',
          'cachorro', 'cão', 'cao', 'dog', 'canino',
          'gato', 'gata', 'felino', 'cat',
          'ração', 'racao', 'ração pet', 'racao pet', 'comida pet', 'petisco',
          'veterinário', 'veterinario', 'vet', 'consulta vet',
          'vacina pet', 'vacina cachorro', 'vacina gato',
          'pet shop', 'petshop', 'banho pet', 'tosa', 'banho e tosa',
          'brinquedo pet', 'coleira', 'guia', 'caminha pet',
          'petz', 'cobasi', 'petlove'
        ],
        subcategories: {
          'alimentação pet': ['ração', 'comida pet', 'petisco'],
          'veterinário': ['veterinário', 'consulta vet', 'vacina pet'],
          'pet shop': ['pet shop', 'banho', 'tosa', 'brinquedo pet']
        }
      },
      'tecnologia': {
        keywords: [
          'celular', 'smartphone', 'iphone', 'samsung', 'motorola', 'xiaomi',
          'computador', 'notebook', 'laptop', 'desktop', 'pc',
          'tablet', 'ipad',
          'fone', 'fone de ouvido', 'headphone', 'airpods', 'earbuds',
          'mouse', 'teclado', 'monitor', 'câmera', 'camera', 'webcam',
          'carregador', 'cabo', 'adaptador', 'hub',
          'software', 'programa', 'aplicativo', 'app', 'assinatura',
          'hd', 'ssd', 'pendrive', 'memória', 'memoria',
          'impressora', 'tinta', 'cartucho',
          'conserto celular', 'conserto notebook', 'assistência técnica', 'assistencia tecnica',
          'kabum', 'pichau', 'terabyte', 'amazon', 'mercado livre', 'magalu'
        ],
        subcategories: {
          'celular': ['celular', 'smartphone', 'iphone', 'samsung'],
          'computador': ['computador', 'notebook', 'laptop', 'pc'],
          'acessórios': ['fone', 'mouse', 'teclado', 'carregador', 'cabo']
        }
      },
      'serviços': {
        keywords: [
          'banco', 'tarifa', 'tarifa bancária', 'anuidade', 'cartão', 'cartao',
          'iof', 'taxa', 'juros', 'multa', 'cobrança', 'cobranca',
          'seguro', 'seguros', 'seguro vida', 'seguro viagem',
          'advogado', 'advocacia', 'jurídico', 'juridico',
          'contador', 'contabilidade', 'imposto', 'imposto de renda', 'ir',
          'despachante', 'cartório', 'cartorio', 'documentação', 'documentacao',
          'assinatura', 'mensalidade', 'plano', 'premium'
        ],
        subcategories: {
          'banco': ['banco', 'tarifa', 'anuidade', 'cartão'],
          'seguros': ['seguro', 'seguro vida', 'seguro viagem'],
          'profissionais': ['advogado', 'contador', 'despachante']
        }
      },
      'outros': {
        keywords: [],
        subcategories: {}
      }
    };

    this.numberWords = {
      'zero': 0, 'um': 1, 'uma': 1, 'dois': 2, 'duas': 2, 'três': 3, 'tres': 3,
      'quatro': 4, 'cinco': 5, 'seis': 6, 'meia': 6, 'sete': 7, 'oito': 8, 'nove': 9,
      'dez': 10, 'onze': 11, 'doze': 12, 'treze': 13, 'quatorze': 14, 'catorze': 14,
      'quinze': 15, 'dezesseis': 16, 'dezessete': 17, 'dezoito': 18, 'dezenove': 19,
      'vinte': 20, 'trinta': 30, 'quarenta': 40, 'cinquenta': 50, 'cinqüenta': 50,
      'sessenta': 60, 'setenta': 70, 'oitenta': 80, 'noventa': 90,
      'cem': 100, 'cento': 100, 'duzentos': 200, 'trezentos': 300, 'quatrocentos': 400,
      'quinhentos': 500, 'seiscentos': 600, 'setecentos': 700, 'oitocentos': 800, 'novecentos': 900,
      'mil': 1000, 'milhão': 1000000, 'milhao': 1000000
    };
  }

  getDeepgramClient() {
    if (!this.deepgramApiKey) {
      throw new Error('DEEPGRAM_API_KEY não configurada. Configure via Secrets do Replit.');
    }
    return createClient(this.deepgramApiKey);
  }

  async transcribeAudio(audioBuffer, options = {}) {
    const startTime = Date.now();
    
    try {
      console.log(`🎙️ Iniciando transcrição com Deepgram (${audioBuffer.length} bytes)`);
      
      const deepgram = this.getDeepgramClient();
      
      const { result, error } = await deepgram.listen.prerecorded.transcribeFile(
        audioBuffer,
        {
          model: 'nova-2',
          language: options.language || 'pt-BR',
          smart_format: true,
          punctuate: true,
          diarize: false,
          utterances: false,
          numerals: true,
        }
      );

      if (error) {
        throw error;
      }

      const duration = Date.now() - startTime;
      const transcript = result.results?.channels?.[0]?.alternatives?.[0]?.transcript || '';
      
      console.log(`✅ Transcrição concluída em ${duration}ms: "${transcript}"`);
      
      return {
        text: transcript,
        language: options.language || 'pt-BR',
        duration: duration,
        model: 'deepgram-nova-2',
        confidence: result.results?.channels?.[0]?.alternatives?.[0]?.confidence || 0
      };
      
    } catch (error) {
      console.error('❌ Erro na transcrição Deepgram:', error);
      throw new Error(`Falha na transcrição: ${error.message}`);
    }
  }

  async downloadAudioFromUrl(audioUrl, headers = {}) {
    try {
      console.log(`⬇️ Baixando áudio de: ${audioUrl}`);
      
      const response = await axios.get(audioUrl, {
        responseType: 'arraybuffer',
        headers: {
          'User-Agent': 'Mozilla/5.0',
          ...headers
        },
        timeout: 30000
      });
      
      console.log(`✅ Áudio baixado: ${response.data.length} bytes`);
      return Buffer.from(response.data);
      
    } catch (error) {
      console.error('❌ Erro ao baixar áudio:', error.message);
      throw new Error(`Falha ao baixar áudio: ${error.message}`);
    }
  }

  async transcribeFromUrl(audioUrl, headers = {}, options = {}) {
    const audioBuffer = await this.downloadAudioFromUrl(audioUrl, headers);
    return await this.transcribeAudio(audioBuffer, options);
  }

  extractAmount(inputText) {
    const text = inputText.toLowerCase();
    console.log(`💵 Extraindo valor de: "${text}"`);
    
    let amount = 0;
    let foundDecimal = false;

    // PRIORIDADE 1: Padrão "valor de X" ou "valor X" - muito comum em mensagens
    // Captura qualquer sequência de dígitos com possíveis separadores (1300, 1.300, 1.300,50, 1.234.567)
    const valorDeMatch = text.match(/valor\s+(?:de\s+)?(?:r\$\s*)?([\d]+(?:[.,][\d]+)*)/i);
    if (valorDeMatch) {
      let rawValue = valorDeMatch[1];
      console.log(`🔍 Valor bruto capturado: "${rawValue}"`);
      
      // Detecta o formato brasileiro:
      // - Se tem vírgula = decimal brasileiro, pontos são milhares (1.300,50 ou 1300,50)
      // - Se tem múltiplos pontos = milhares brasileiros (1.234.567)
      // - Se tem um ponto seguido de 3 dígitos = milhar brasileiro (1.300)
      // - Senão = número puro ou decimal americano
      
      const dotCount = (rawValue.match(/\./g) || []).length;
      const hasComma = rawValue.includes(',');
      
      if (hasComma) {
        // Formato brasileiro com decimais: 1.300,50 ou 1.234.567,89
        rawValue = rawValue.replace(/\./g, '').replace(',', '.');
      } else if (dotCount >= 2) {
        // Múltiplos pontos = milhares brasileiros: 1.234.567
        rawValue = rawValue.replace(/\./g, '');
      } else if (dotCount === 1) {
        // Um ponto: pode ser milhar (1.300) ou decimal (13.00)
        const parts = rawValue.split('.');
        if (parts[1].length === 3) {
          // 1.300 = milhar brasileiro
          rawValue = rawValue.replace('.', '');
        }
        // Senão mantém como decimal
      }
      // Se não tem ponto nem vírgula, é número puro (1300)
      
      const parsed = parseFloat(rawValue);
      if (!isNaN(parsed) && parsed > 0) {
        amount = parsed;
        console.log(`💰 Valor após 'valor de': R$ ${amount.toFixed(2)}`);
        return amount;
      }
    }

    const decimalMatch = text.match(/(\d+)[,.](\d{1,2})(?!\d)/);
    if (decimalMatch) {
      const inteiro = parseInt(decimalMatch[1]);
      const decimal = parseInt(decimalMatch[2]);
      const decimalValue = decimalMatch[2].length === 1 ? decimal * 10 : decimal;
      amount = inteiro + (decimalValue / 100);
      foundDecimal = true;
      console.log(`💰 Valor com decimais encontrado: R$ ${amount.toFixed(2)}`);
    }

    const writtenAmount = this.parseWrittenNumber(text);
    if (writtenAmount > 0 && writtenAmount > amount) {
      amount = writtenAmount;
      console.log(`📝 Valor por extenso encontrado: R$ ${amount.toFixed(2)}`);
    }

    const rMatch = text.match(/r\$\s*(\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?)/i);
    if (rMatch) {
      let cleanValue = rMatch[1].replace(/\./g, '').replace(',', '.');
      const parsed = parseFloat(cleanValue);
      if (!isNaN(parsed) && parsed > amount) {
        amount = parsed;
        console.log(`💰 Valor com R$ encontrado: R$ ${amount.toFixed(2)}`);
      }
    }

    const centavoMatch = text.match(/(\d+)\s*(?:reais?)?\s*(?:e\s*)?(\d+)\s*(?:centavos?|cents?)/i);
    if (centavoMatch) {
      const reais = parseInt(centavoMatch[1]) || 0;
      const centavos = parseInt(centavoMatch[2]) || 0;
      const total = reais + (centavos / 100);
      if (total > amount) {
        amount = total;
        console.log(`💰 Valor com centavos: R$ ${amount.toFixed(2)}`);
      }
    }

    const milharesMatch = text.match(/(\d{1,3})\.(\d{3})(?:[,.](\d{1,2}))?/);
    if (milharesMatch) {
      const milhares = parseInt(milharesMatch[1]) * 1000 + parseInt(milharesMatch[2]);
      const centavos = milharesMatch[3] ? parseInt(milharesMatch[3]) : 0;
      const total = milhares + (centavos / 100);
      if (total > amount) {
        amount = total;
        console.log(`💰 Valor em milhares: R$ ${amount.toFixed(2)}`);
      }
    }

    // Fallback: pegar o MAIOR número encontrado no texto (não o primeiro)
    if (!foundDecimal && amount === 0) {
      const allNumbers = text.match(/\b(\d+)\b/g);
      if (allNumbers) {
        // Filtra números que parecem ser dia do mês (1-31 precedidos de "dia")
        const diaMatch = text.match(/dia\s+(\d{1,2})\b/i);
        const diaNumero = diaMatch ? parseInt(diaMatch[1]) : null;
        
        for (const numStr of allNumbers) {
          const num = parseInt(numStr);
          // Ignora o número se for o dia do mês
          if (diaNumero !== null && num === diaNumero && num <= 31) {
            continue;
          }
          if (num > amount) {
            amount = num;
          }
        }
        if (amount > 0) {
          console.log(`💰 Maior valor numérico encontrado: R$ ${amount.toFixed(2)}`);
        }
      }
    }

    console.log(`💰 Valor final extraído: R$ ${amount.toFixed(2)}`);
    return amount;
  }

  parseWrittenNumber(text) {
    const reaisECentavosRegex = /(.+?)\s+(?:reais?|conto|pila)\s+(?:e\s+)?(.+?)\s+(?:centavos?)/gi;
    let match = reaisECentavosRegex.exec(text);
    if (match) {
      const reaisPart = this.parseNumberWords([null, match[1]]);
      const centavosPart = this.parseNumberWords([null, match[2]]);
      if (reaisPart > 0 || centavosPart > 0) {
        return reaisPart + (centavosPart / 100);
      }
    }

    const reaisSoRegex = /(.+?)\s+(?:reais?|conto|pila)(?!\s+(?:e\s+)?\S+\s+centavos?)/gi;
    match = reaisSoRegex.exec(text);
    if (match) {
      const result = this.parseNumberWords([null, match[1]]);
      if (result > 0) return result;
    }

    return 0;
  }

  parseNumberWords(match) {
    if (!match || !match[1]) return 0;
    
    const words = match[1].toLowerCase().split(/\s+e\s+|\s+/);
    let total = 0;
    let current = 0;

    for (const word of words) {
      if (this.numberWords[word] !== undefined) {
        const value = this.numberWords[word];
        
        if (value === 1000) {
          current = current === 0 ? 1000 : current * 1000;
        } else if (value === 1000000) {
          current = current === 0 ? 1000000 : current * 1000000;
        } else if (value >= 100) {
          current += value;
        } else {
          current += value;
        }
      }
    }

    total += current;
    return total;
  }

  async parseFinancialCommand(transcribedText) {
    const text = transcribedText.toLowerCase().trim();
    const originalText = transcribedText.trim();
    
    console.log(`🔍 Analisando comando: "${text}"`);

    if (this.balanceKeywords.some(keyword => text.includes(keyword))) {
      console.log('📊 Comando SALDO identificado');
      return { type: 'balance', rawText: originalText };
    }

    if (this.listKeywords.some(keyword => text.includes(keyword))) {
      console.log('📋 Comando LISTA identificado');
      return { type: 'list', rawText: originalText };
    }

    if (this.queryKeywords.some(keyword => text.includes(keyword))) {
      console.log('📊 Comando CONSULTA identificado');
      return { type: 'query', rawText: originalText };
    }

    const amount = this.extractAmount(text);

    // Palavras que FORÇAM despesa (mesmo que haja palavras de receita)
    const expenseForceKeywords = [
      'aluguel', 'condomínio', 'condominio', 'conta de luz', 'conta de água', 'conta de agua',
      'iptu', 'ipva', 'seguro', 'mensalidade', 'prestação', 'prestacao', 'parcela',
      'fatura', 'boleto', 'financiamento', 'empréstimo', 'emprestimo',
      'gastei', 'paguei', 'comprei', 'pagar', 'gastar', 'comprar',
      'pagamento de agua', 'pagamento de água', 'pagamento de luz', 'pagamento de energia',
      'pagamento de internet', 'pagamento de aluguel', 'pagamento de condominio', 'pagamento de condomínio',
      'pagamento de gas', 'pagamento de gás', 'pagamento de telefone',
      'registrar pagamento', 'pagar conta'
    ];
    
    // Verifica padrões de despesa com regex (pagamento de + conta)
    const expensePatterns = [
      /pagamento\s+(?:de\s+)?(?:agua|água|luz|energia|internet|aluguel|condominio|condomínio|gas|gás|telefone)/i,
      /registrar\s+pagamento/i,
      /pagar\s+(?:conta|boleto|fatura)/i
    ];
    const hasExpensePattern = expensePatterns.some(pattern => pattern.test(text));
    
    // Palavras que indicam que o aluguel é RECEBIDO (não pago)
    const incomeContextKeywords = [
      'recebi', 'recebido', 'receber', 'inquilino', 'locatário', 'locatario',
      'aluguel recebido', 'recebi aluguel', 'inquilino pagou'
    ];

    // Verifica se é uma despesa forçada
    let isExpenseForced = expenseForceKeywords.some(keyword => text.includes(keyword)) || hasExpensePattern;
    const hasIncomeContext = incomeContextKeywords.some(keyword => text.includes(keyword));
    
    // Se tem contexto de receita, desativa a despesa forçada (exceto se for padrão forte de despesa)
    if (hasIncomeContext && !hasExpensePattern) {
      isExpenseForced = false;
    }
    
    // Se tem palavra/padrão de despesa E não tem contexto de receita, é despesa
    // Para múltiplas transações, aceitar mesmo sem valor (amount=0) se tiver categoria
    if (isExpenseForced) {
      const categoryResult = this.inferCategoryWithSubcategory(text);
      
      // Se tem valor OU tem categoria conhecida (para múltiplas transações sem valor)
      if (amount > 0 || categoryResult.category !== 'outros') {
        console.log(`💸 DESPESA identificada (palavra-chave): R$ ${amount.toFixed(2)}`);
        
        const description = this.extractDescription(text, 'expense');

        return {
          type: 'expense',
          description: description || 'Despesa',
          amount: amount,
          category: categoryResult.category,
          subcategory: categoryResult.subcategory,
          rawText: originalText,
          needsCategoryConfirmation: categoryResult.category === 'outros'
        };
      }
    }

    const isIncome = this.incomeKeywords.some(keyword => text.includes(keyword));

    if (isIncome && !isExpenseForced) {
      console.log(`💵 RECEITA identificada: R$ ${amount.toFixed(2)}`);
      
      const description = this.extractDescription(text, 'income');
      const categoryResult = this.inferCategoryWithSubcategory(text);

      return {
        type: 'income',
        description: description || 'Receita',
        amount: amount || 0,
        category: categoryResult.category,
        subcategory: categoryResult.subcategory,
        rawText: originalText,
        needsCategoryConfirmation: categoryResult.category === 'outros'
      };
    }

    if (amount > 0) {
      console.log(`💸 DESPESA identificada (padrão): R$ ${amount.toFixed(2)}`);
      
      const description = this.extractDescription(text, 'expense');
      const categoryResult = this.inferCategoryWithSubcategory(text);

      return {
        type: 'expense',
        description: description || 'Despesa',
        amount: amount,
        category: categoryResult.category,
        subcategory: categoryResult.subcategory,
        rawText: originalText,
        needsCategoryConfirmation: categoryResult.category === 'outros'
      };
    }

    console.log('❌ Comando não identificado - sem valor encontrado');
    return {
      type: 'unknown',
      rawText: originalText,
      suggestion: 'Não consegui identificar o valor. Tente novamente, por exemplo:\n• "Mercado 84 e 35 centavos"\n• "Gastei 50 reais no almoço"\n• "Recebi 1500 de salário"'
    };
  }

  extractDescription(text, type) {
    let description = text;

    const removePatterns = [
      /r\$\s*\d+(?:[.,]\d+)?/gi,
      /\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?/g,
      /\d+\s*(?:reais?|conto|pila|mango|pratas?|centavos?|cents?)/gi,
      /\d+\s*(?:vírgula|virgula|ponto|e)\s*\d+/gi,
      /\b\d+\b/g,
    ];

    for (const pattern of removePatterns) {
      description = description.replace(pattern, '');
    }

    const wordsToRemove = type === 'income'
      ? ['recebi', 'receber', 'recebendo', 'recebido', 'ganhei', 'ganhar', 'ganhando', 'ganho', 'ganha', 
         'depositaram', 'deposito', 'depositei', 'depositado', 'entrou', 'caiu', 'veio',
         'entrada', 'entradas', 'receita', 'receitas', 'credito', 'creditado',
         'pagaram', 'pago', 'transferiram', 'extra',
         'de', 'do', 'da', 'no', 'na', 'com', 'por', 'para', 'reais', 'real']
      : ['gastei', 'paguei', 'comprei', 'tirei', 'de', 'do', 'da', 'no', 'na', 'com', 'por', 'para', 'reais', 'real'];

    const regex = new RegExp(`\\b(${wordsToRemove.join('|')})\\b`, 'gi');
    description = description.replace(regex, '');

    description = description.replace(/\s+/g, ' ').trim();

    if (description) {
      description = description.charAt(0).toUpperCase() + description.slice(1);
    }

    return description || null;
  }

  inferCategoryWithSubcategory(text) {
    const lowerText = text.toLowerCase();
    
    for (const [categoryName, categoryData] of Object.entries(this.categoryDatabase)) {
      if (categoryName === 'outros') continue;
      
      for (const keyword of categoryData.keywords) {
        if (lowerText.includes(keyword)) {
          console.log(`📁 Categoria identificada: ${categoryName} (palavra: "${keyword}")`);
          
          let matchedSubcategory = null;
          for (const [subName, subKeywords] of Object.entries(categoryData.subcategories)) {
            for (const subKeyword of subKeywords) {
              if (lowerText.includes(subKeyword)) {
                matchedSubcategory = subName;
                console.log(`📂 Subcategoria identificada: ${subName}`);
                break;
              }
            }
            if (matchedSubcategory) break;
          }

          return {
            category: categoryName,
            subcategory: matchedSubcategory,
            keyword: keyword
          };
        }
      }
    }

    console.log('📁 Categoria não identificada - será "outros"');
    return {
      category: 'outros',
      subcategory: null,
      keyword: null
    };
  }

  inferCategory(text) {
    const result = this.inferCategoryWithSubcategory(text);
    return result.category;
  }

  async parseMultipleTransactions(transcribedText) {
    const text = transcribedText.toLowerCase().trim();
    const originalText = transcribedText.trim();
    
    console.log(`🔄 Verificando múltiplas transações em: "${text}"`);

    // Separadores que indicam múltiplas transações
    // Ordem importa: mais específicos primeiro
    const separatorPatterns = [
      /\s+e\s+também\s+/i,
      /\s+além\s+de\s+/i,
      /\s+alem\s+de\s+/i,
      /\s+também\s+/i,
      /\s+tambem\s+/i,
      // "mais" seguido de valor ou palavra-chave de transação
      /\s+mais\s+(?=\d|r\$|recebi|ganhei|gastei|paguei|comprei|salário|salario|13|décimo|decimo)/i,
      // "e" seguido de valor ou palavra-chave de transação (para evitar falsos positivos)
      /\s+e\s+(?=\d+\s*(?:reais?|de\s+|do\s+|da\s+)|r\$|recebi|ganhei|gastei|paguei|comprei|13|décimo|decimo|salário|salario)/i,
      // "e" seguido de palavras que indicam outra conta/despesa
      /\s+e\s+(?=agua|água|luz|energia|internet|aluguel|condominio|condomínio|telefone|gás|gas)/i,
    ];

    let parts = [originalText];
    
    // Tenta dividir o texto usando os padrões de separação
    for (const pattern of separatorPatterns) {
      const newParts = [];
      for (const part of parts) {
        const splitResult = part.split(pattern);
        if (splitResult.length > 1) {
          newParts.push(...splitResult.filter(p => p.trim().length > 0));
        } else {
          newParts.push(part);
        }
      }
      parts = newParts;
    }

    // Remove partes vazias e limpa espaços
    parts = parts.map(p => p.trim()).filter(p => p.length > 0);
    
    console.log(`📝 Partes encontradas: ${parts.length}`, parts);

    // Se só tem uma parte, retorna o resultado normal
    if (parts.length <= 1) {
      const result = await this.parseFinancialCommand(originalText);
      return [result];
    }

    // Processa cada parte como uma transação separada
    const transactions = [];
    let lastType = null; // Para herdar o tipo da transação anterior se necessário
    let lastAmount = null; // Para usar como referência se necessário
    
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      console.log(`🔍 Processando parte ${i + 1}: "${part}"`);
      
      let result = await this.parseFinancialCommand(part);
      
      // Se conseguiu identificar tipo mas amount é 0, tenta extrair valor novamente
      if ((result.type === 'expense' || result.type === 'income') && result.amount === 0) {
        const extractedAmount = this.extractAmount(part);
        if (extractedAmount > 0) {
          result.amount = extractedAmount;
          console.log(`💰 Valor re-extraído para parte ${i + 1}: R$ ${extractedAmount}`);
        }
      }
      
      // Se não conseguiu identificar o tipo mas temos lastType, tenta herdar
      if (result.type === 'unknown' && lastType) {
        const amount = this.extractAmount(part);
        const description = this.extractDescription(part, lastType === 'income' ? 'income' : 'expense');
        const categoryResult = this.inferCategoryWithSubcategory(part);
        
        // Se tem valor ou tem descrição que indica uma categoria conhecida
        if (amount > 0 || categoryResult.category !== 'outros') {
          result = {
            type: lastType,
            description: description || (lastType === 'income' ? 'Receita' : 'Despesa'),
            amount: amount > 0 ? amount : (lastAmount || 0),
            category: categoryResult.category,
            subcategory: categoryResult.subcategory,
            rawText: part,
            needsCategoryConfirmation: categoryResult.category === 'outros',
            inheritedType: true
          };
          console.log(`🔄 Tipo herdado para parte ${i + 1}: ${lastType}`);
        }
      }
      
      // Atualiza lastType e lastAmount se essa transação tem tipo definido
      if (result.type === 'income' || result.type === 'expense') {
        lastType = result.type;
        if (result.amount > 0) {
          lastAmount = result.amount;
        }
      }
      
      // Só adiciona se é uma transação válida (tem tipo e valor ou tem categoria conhecida sem valor)
      if ((result.type === 'income' || result.type === 'expense') && result.amount > 0) {
        transactions.push(result);
        console.log(`✅ Transação ${i + 1} válida: ${result.type} R$ ${result.amount}`);
      } else if ((result.type === 'income' || result.type === 'expense') && result.amount === 0 && result.category !== 'outros') {
        // Transação sem valor mas com categoria conhecida - pode ser conta a pagar
        result.needsValueInput = true;
        transactions.push(result);
        console.log(`⚠️ Transação ${i + 1} sem valor definido: ${result.type} - ${result.category}`);
      } else {
        console.log(`⚠️ Parte ${i + 1} não é uma transação válida:`, result.type, result.amount);
      }
    }

    // Se não encontrou nenhuma transação válida, retorna o resultado do texto original
    if (transactions.length === 0) {
      const result = await this.parseFinancialCommand(originalText);
      return [result];
    }

    console.log(`🎯 Total de transações encontradas: ${transactions.length}`);
    return transactions;
  }
}

const transcriptionService = new TranscriptionService();

module.exports = transcriptionService;
