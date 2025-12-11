const dataLayer = require('./dataLayer');

const DEFAULT_CATEGORIES = [
  { 
    id: 'moradia', 
    name: 'Moradia', 
    icon: '🏠', 
    color: '#EC4899',
    subcategories: [
      { id: 'aluguel', name: 'Aluguel', icon: '🏠', keywords: ['aluguel', 'alugel', 'condomínio', 'condominio'] },
      { id: 'internet', name: 'Internet', icon: '💻', keywords: ['internet', 'wifi', 'wi-fi', 'fibra', 'banda larga', 'net', 'vivo fibra', 'claro', 'oi'] },
      { id: 'luz', name: 'Luz', icon: '💡', keywords: ['luz', 'energia', 'conta de luz', 'enel', 'celpe', 'cemig', 'eletricidade', 'eletrica', 'cpfl', 'light', 'coelba', 'energisa'] },
      { id: 'agua', name: 'Água', icon: '💧', keywords: ['agua', 'água', 'saneamento', 'sabesp', 'saneago', 'compesa', 'cagece', 'copasa', 'embasa', 'caern'] },
      { id: 'gas', name: 'Gás', icon: '🔥', keywords: ['gas', 'gás', 'botijao', 'botijão', 'gas de cozinha', 'gás encanado', 'comgas', 'supergasbras', 'ultragaz', 'liquigas'] },
      { id: 'streaming', name: 'Streaming', icon: '📺', keywords: ['streaming'] },
      { id: 'netflix', name: 'Netflix', icon: '🎬', keywords: ['netflix'] },
      { id: 'hbo', name: 'HBO Max', icon: '🎬', keywords: ['hbo', 'hbo max', 'max'] },
      { id: 'disney', name: 'Disney+', icon: '🎬', keywords: ['disney', 'disney+', 'disney plus'] },
      { id: 'prime', name: 'Prime Video', icon: '🎬', keywords: ['prime', 'prime video', 'amazon prime'] },
      { id: 'spotify', name: 'Spotify', icon: '🎵', keywords: ['spotify', 'spotfy'] },
      { id: 'telefone', name: 'Telefone', icon: '📱', keywords: ['telefone', 'celular', 'conta do celular', 'plano', 'tim', 'vivo', 'claro', 'oi'] },
      { id: 'iptu', name: 'IPTU', icon: '🏛️', keywords: ['iptu'] },
      { id: 'seguro_residencial', name: 'Seguro Residencial', icon: '🛡️', keywords: ['seguro residencial', 'seguro casa', 'seguro do apartamento'] }
    ]
  },
  { 
    id: 'alimentacao', 
    name: 'Alimentação', 
    icon: '🍔', 
    color: '#10B981',
    subcategories: [
      { id: 'mercado', name: 'Mercado', icon: '🛒', keywords: ['mercado', 'supermercado', 'super mercado', 'super', 'mercearia', 'quitanda', 'armazem', 'armazém', 'emporio', 'empório', 'minimercado', 'mini mercado', 'compras', 'feira', 'hortifruti', 'sacolao', 'sacolão', 'acougue', 'açougue', 'atacado', 'atacadao', 'atacadão', 'assai', 'assaí', 'carrefour', 'extra', 'pao de acucar', 'pão de açúcar', 'dia', 'aldi', 'big', 'bh', 'bretas', 'guanabara', 'mundial', 'prezunic', 'sendas', 'sonda', 'nacional', 'zaffari', 'festval', 'muffato', 'condor', 'angeloni', 'forte', 'koch', 'bistek', 'bodega', 'venda', 'vendinha', 'mercadinho', 'armazem do ze', 'mercado do', 'mini box'] },
      { id: 'restaurante', name: 'Restaurante', icon: '🍽️', keywords: ['restaurante', 'almoço', 'almoco', 'jantar', 'refeição', 'refeicao', 'comida', 'rango', 'boia', 'bóia', 'ranchinho'] },
      { id: 'lanche', name: 'Lanche', icon: '🍔', keywords: ['lanche', 'lanchonete', 'hamburguer', 'hamburger', 'hambúrguer', 'pizza', 'pizzaria', 'mcdonalds', 'mc donalds', 'burger king', 'bk', 'subway', 'hot dog', 'cachorro quente', 'salgado', 'pastel', 'pastelaria', 'coxinha', 'esfiha', 'esfirra', 'açaí', 'acai', 'sorvete', 'sorveteria', 'dogao', 'dogão', 'xis', 'x-salada', 'x-tudo'] },
      { id: 'delivery', name: 'Delivery', icon: '🛵', keywords: ['delivery', 'ifood', 'rappi', 'uber eats', 'entrega', 'pedido', 'zé delivery', 'ze delivery', 'aiqfome'] },
      { id: 'cafe', name: 'Café', icon: '☕', keywords: ['cafe', 'café', 'cafeteria', 'starbucks', 'padaria', 'padoca', 'panificadora'] },
      { id: 'bebidas', name: 'Bebidas', icon: '🍺', keywords: ['bebida', 'bebidas', 'cerveja', 'vinho', 'drinks', 'bar', 'happy hour', 'birita', 'breja', 'gelada', 'role', 'rolê'] },
      { id: 'marmita', name: 'Marmita', icon: '🍱', keywords: ['marmita', 'marmitex', 'quentinha', 'pf', 'prato feito', 'bandejao', 'bandejão', 'refeitorio', 'refeitório'] }
    ]
  },
  { 
    id: 'transporte', 
    name: 'Transporte', 
    icon: '🚗', 
    color: '#3B82F6',
    subcategories: [
      { id: 'combustivel', name: 'Combustível', icon: '⛽', keywords: ['combustivel', 'combustível', 'gasolina', 'etanol', 'alcool', 'álcool', 'diesel', 'posto', 'abasteci', 'abastecimento', 'shell', 'ipiranga', 'petrobras', 'ale', 'br'] },
      { id: 'estacionamento', name: 'Estacionamento', icon: '🅿️', keywords: ['estacionamento', 'estacionar', 'vaga', 'parquimetro', 'parquímetro', 'zona azul', 'estapar'] },
      { id: 'manutencao_veiculo', name: 'Manutenção', icon: '🔧', keywords: ['mecanico', 'mecânico', 'oficina', 'manutencao', 'manutenção', 'revisao', 'revisão', 'troca de oleo', 'troca de óleo', 'pneu', 'pneus', 'borracharia', 'alinhamento', 'balanceamento', 'suspensao', 'suspensão', 'freio', 'embreagem', 'mecanico do', 'oficina do', 'seu', 'dona', 'do japa', 'do japonês', 'do japones'] },
      { id: 'documentacao_veiculo', name: 'Documentação', icon: '📋', keywords: ['ipva', 'licenciamento', 'dpvat', 'documentacao', 'documentação', 'multa', 'detran', 'crlv', 'renavam'] },
      { id: 'lavagem', name: 'Lavagem', icon: '🚿', keywords: ['lavagem', 'lavar carro', 'lava jato', 'lava-jato', 'lavacar', 'lava rapido', 'lava rápido'] },
      { id: 'funilaria', name: 'Funilaria', icon: '🔨', keywords: ['funilaria', 'lanternagem', 'pintura', 'batida', 'amassado', 'arranhao', 'arranhão', 'polimento'] },
      { id: 'seguro_veiculo', name: 'Seguro', icon: '🛡️', keywords: ['seguro do carro', 'seguro veiculo', 'seguro veículo', 'seguro auto', 'porto seguro', 'azul seguros', 'liberty'] },
      { id: 'uber', name: 'Uber/99', icon: '🚕', keywords: ['uber', '99', 'taxi', 'táxi', 'corrida', '99pop', 'cabify', 'indriver', '99 pop', 'pop', 'moto taxi', 'mototaxi'] },
      { id: 'transporte_publico', name: 'Transporte Público', icon: '🚌', keywords: ['onibus', 'ônibus', 'metro', 'metrô', 'trem', 'passagem', 'bilhete unico', 'bilhete único', 'brt', 'vlt', 'bonde', 'integração', 'integracao'] },
      { id: 'pedagio', name: 'Pedágio', icon: '🛣️', keywords: ['pedagio', 'pedágio', 'sem parar', 'conectcar', 'veloe', 'move mais', 'tag'] }
    ]
  },
  { 
    id: 'saude', 
    name: 'Saúde', 
    icon: '⚕️', 
    color: '#EF4444',
    subcategories: [
      { id: 'farmacia', name: 'Farmácia', icon: '💊', keywords: ['farmacia', 'farmácia', 'remedio', 'remédio', 'medicamento', 'drogaria', 'droga raia', 'drogasil', 'pague menos', 'venancio', 'panvel', 'pacheco', 'sao joao', 'são joão', 'ultrafarma'] },
      { id: 'consulta', name: 'Consulta', icon: '👨‍⚕️', keywords: ['consulta', 'medico', 'médico', 'doutor', 'doutora', 'clinica', 'clínica', 'dr', 'dra'] },
      { id: 'exame', name: 'Exame', icon: '🔬', keywords: ['exame', 'exames', 'laboratorio', 'laboratório', 'sangue', 'checkup', 'check-up', 'delboni', 'fleury', 'hermes pardini'] },
      { id: 'plano_saude', name: 'Plano de Saúde', icon: '🏥', keywords: ['plano de saude', 'plano de saúde', 'unimed', 'sulamerica', 'bradesco saude', 'amil', 'hapvida', 'notredame', 'prevent senior'] },
      { id: 'dentista', name: 'Dentista', icon: '🦷', keywords: ['dentista', 'dente', 'odonto', 'odontologico', 'odontológico', 'ortodontia', 'clareamento', 'canal'] },
      { id: 'psicologia', name: 'Psicologia', icon: '🧠', keywords: ['psicologo', 'psicólogo', 'psicóloga', 'psicologa', 'terapia', 'terapeuta', 'psiquiatra', 'analise', 'análise'] },
      { id: 'academia', name: 'Academia', icon: '🏋️', keywords: ['academia', 'gym', 'musculacao', 'musculação', 'smart fit', 'smartfit', 'bluefit', 'crossfit', 'bio ritmo', 'bodytech', 'treino'] },
      { id: 'otica', name: 'Ótica', icon: '👓', keywords: ['otica', 'ótica', 'oculos', 'óculos', 'lente', 'lentes', 'chilli beans'] }
    ]
  },
  { 
    id: 'lazer', 
    name: 'Lazer', 
    icon: '🎮', 
    color: '#F59E0B',
    subcategories: [
      { id: 'cinema', name: 'Cinema', icon: '🎬', keywords: ['cinema', 'filme', 'cinemark', 'cinepolis', 'uci', 'kinoplex'] },
      { id: 'shows', name: 'Shows', icon: '🎤', keywords: ['show', 'shows', 'ingresso', 'ingressos', 'concerto', 'festival', 'teatro', 'peça', 'peca'] },
      { id: 'jogos', name: 'Jogos', icon: '🎮', keywords: ['jogo', 'jogos', 'game', 'games', 'playstation', 'xbox', 'nintendo', 'steam', 'ps5', 'ps4'] },
      { id: 'viagem', name: 'Viagem', icon: '✈️', keywords: ['viagem', 'viagens', 'passagem aerea', 'passagem aérea', 'hotel', 'hospedagem', 'airbnb', 'latam', 'gol', 'azul', 'booking', 'decolar'] },
      { id: 'passeio', name: 'Passeio', icon: '🎡', keywords: ['passeio', 'parque', 'zoologico', 'zoológico', 'museu', 'teatro', 'role', 'rolê', 'rolezinho'] },
      { id: 'assinaturas', name: 'Assinaturas', icon: '📦', keywords: ['assinatura', 'assinaturas', 'clube', 'box', 'premium', 'plus'] }
    ]
  },
  { 
    id: 'educacao', 
    name: 'Educação', 
    icon: '📚', 
    color: '#8B5CF6',
    subcategories: [
      { id: 'escola', name: 'Escola', icon: '🏫', keywords: ['escola', 'colegio', 'colégio', 'mensalidade escolar'] },
      { id: 'faculdade', name: 'Faculdade', icon: '🎓', keywords: ['faculdade', 'universidade', 'mensalidade', 'matricula', 'matrícula', 'usp', 'unicamp', 'puc', 'mackenzie'] },
      { id: 'cursos', name: 'Cursos', icon: '📖', keywords: ['curso', 'cursos', 'aula', 'aulas', 'treinamento', 'workshop', 'udemy', 'coursera', 'alura', 'rocketseat'] },
      { id: 'material', name: 'Material Escolar', icon: '✏️', keywords: ['material escolar', 'caderno', 'livro', 'livros', 'apostila', 'kalunga', 'livraria'] },
      { id: 'idiomas', name: 'Idiomas', icon: '🌍', keywords: ['ingles', 'inglês', 'espanhol', 'idioma', 'idiomas', 'duolingo', 'wizard', 'ccaa', 'fisk', 'cultura inglesa', 'open english'] }
    ]
  },
  { 
    id: 'compras', 
    name: 'Compras', 
    icon: '🛍️', 
    color: '#F472B6',
    subcategories: [
      { id: 'roupas', name: 'Roupas', icon: '👕', keywords: ['roupa', 'roupas', 'camisa', 'calca', 'calça', 'vestido', 'blusa', 'renner', 'riachuelo', 'c&a', 'marisa', 'zara', 'hering', 'cea'] },
      { id: 'calcados', name: 'Calçados', icon: '👟', keywords: ['tenis', 'tênis', 'sapato', 'sapatos', 'calcado', 'calçado', 'sandalia', 'sandália', 'centauro', 'netshoes', 'arezzo', 'nike', 'adidas'] },
      { id: 'eletronicos', name: 'Eletrônicos', icon: '📱', keywords: ['celular', 'smartphone', 'computador', 'notebook', 'eletronico', 'eletrônico', 'fone', 'tablet', 'iphone', 'samsung', 'xiaomi', 'magazineluiza', 'magalu', 'americanas', 'casas bahia', 'fast shop'] },
      { id: 'apps_online', name: 'Compras/Apps', icon: '📦', keywords: ['shein', 'shopee', 'shoppe', 'shoppee', 'mercado livre', 'mercadolivre', 'ml', 'aliexpress', 'ali express', 'wish', 'amazon', 'kabum', 'terabyte', 'pichau', 'app', 'aplicativo', 'compra online', 'compras online', 'e-commerce', 'ecommerce', 'loja virtual', 'temu'] },
      { id: 'casa', name: 'Casa', icon: '🏠', keywords: ['decoracao', 'decoração', 'movel', 'móvel', 'moveis', 'móveis', 'casa', 'lar', 'tok stok', 'etna', 'leroy', 'leroy merlin', 'telha norte', 'c&c', 'dicico'] },
      { id: 'presentes', name: 'Presentes', icon: '🎁', keywords: ['presente', 'presentes', 'gift', 'aniversario', 'aniversário', 'mimo', 'lembranca', 'lembrança'] },
      { id: 'beleza', name: 'Beleza', icon: '💅', keywords: ['beleza', 'cosmetico', 'cosmético', 'maquiagem', 'perfume', 'cabelo', 'salao', 'salão', 'barbearia', 'manicure', 'boticario', 'natura', 'avon', 'oboticario', 'sephora'] }
    ]
  },
  { 
    id: 'financeiro', 
    name: 'Financeiro', 
    icon: '💳', 
    color: '#6366F1',
    subcategories: [
      { id: 'cartao_credito', name: 'Cartão de Crédito', icon: '💳', keywords: ['cartao', 'cartão', 'fatura', 'credito', 'crédito', 'nubank', 'inter', 'c6', 'itau', 'bradesco', 'santander', 'bb', 'caixa', 'next', 'original', 'roxinho', 'laranjinha'] },
      { id: 'emprestimo', name: 'Empréstimo', icon: '🏦', keywords: ['emprestimo', 'empréstimo', 'financiamento', 'parcela', 'consignado', 'carne', 'carnê', 'prestacao', 'prestação'] },
      { id: 'taxas', name: 'Taxas Bancárias', icon: '📊', keywords: ['taxa', 'tarifa', 'anuidade', 'juros', 'iof', 'ted', 'doc'] },
      { id: 'pix', name: 'PIX/Transferência', icon: '💸', keywords: ['pix', 'transferencia', 'transferência', 'ted', 'doc'] }
    ]
  },
  { 
    id: 'pets', 
    name: 'Pets', 
    icon: '🐾', 
    color: '#A855F7',
    subcategories: [
      { id: 'racao', name: 'Ração', icon: '🦴', keywords: ['racao', 'ração', 'pet shop', 'petshop', 'petz', 'cobasi', 'petlove'] },
      { id: 'veterinario', name: 'Veterinário', icon: '🏥', keywords: ['veterinario', 'veterinário', 'vet', 'vacina', 'consulta pet'] },
      { id: 'banho_tosa', name: 'Banho e Tosa', icon: '🛁', keywords: ['banho', 'tosa', 'grooming', 'petshop'] },
      { id: 'acessorios_pet', name: 'Acessórios', icon: '🎀', keywords: ['coleira', 'brinquedo pet', 'caminha', 'acessorio pet', 'acessório pet'] }
    ]
  },
  { 
    id: 'filhos', 
    name: 'Filhos', 
    icon: '👶', 
    color: '#EC4899',
    subcategories: [
      { id: 'fralda', name: 'Fralda', icon: '👶', keywords: ['fralda', 'fraldas', 'pampers', 'huggies', 'mamypoko'] },
      { id: 'brinquedos', name: 'Brinquedos', icon: '🧸', keywords: ['brinquedo', 'brinquedos', 'toy', 'toys', 'ri happy', 'pbkids'] },
      { id: 'escola_filho', name: 'Escola', icon: '🏫', keywords: ['escola do filho', 'escola da filha', 'creche', 'bercario', 'berçário'] },
      { id: 'roupa_crianca', name: 'Roupas', icon: '👕', keywords: ['roupa crianca', 'roupa criança', 'roupa infantil', 'roupinha'] }
    ]
  },
  { 
    id: 'salario', 
    name: 'Salário', 
    icon: '💰', 
    color: '#10B981',
    subcategories: [
      { id: 'salario_mensal', name: 'Salário Mensal', icon: '💵', keywords: ['salario', 'salário', 'pagamento', 'contracheque', 'holerite', 'trampo', 'trabalho'] },
      { id: 'decimo_terceiro', name: '13º Salário', icon: '🎄', keywords: ['decimo terceiro', 'décimo terceiro', '13 salario', '13 salário', '13º', 'decimo'] },
      { id: 'ferias', name: 'Férias', icon: '🏖️', keywords: ['ferias', 'férias', '1/3 ferias', '1/3 férias', 'abono'] },
      { id: 'plr', name: 'PLR/Bônus', icon: '🎯', keywords: ['plr', 'bonus', 'bônus', 'participacao lucros', 'participação lucros', 'ppr'] },
      { id: 'vale_alimentacao', name: 'Vale Alimentação', icon: '🍽️', keywords: ['vale alimentacao', 'vale alimentação', 'va', 'vr', 'vale refeicao', 'vale refeição', 'alelo', 'sodexo', 'ticket', 'flash', 'caju', 'swile'] }
    ]
  },
  { 
    id: 'investimento', 
    name: 'Investimento', 
    icon: '📈', 
    color: '#6366F1',
    subcategories: [
      { id: 'acoes', name: 'Ações', icon: '📊', keywords: ['acoes', 'ações', 'bolsa', 'b3', 'ativo', 'ativos', 'clear', 'xp', 'rico', 'btg'] },
      { id: 'renda_fixa', name: 'Renda Fixa', icon: '🔒', keywords: ['renda fixa', 'cdb', 'tesouro', 'tesouro direto', 'lci', 'lca', 'debenture', 'debênture'] },
      { id: 'fundos', name: 'Fundos', icon: '📁', keywords: ['fundo', 'fundos', 'fii', 'fundo imobiliario', 'fundo imobiliário', 'fiagro'] },
      { id: 'cripto', name: 'Criptomoedas', icon: '₿', keywords: ['cripto', 'criptomoeda', 'bitcoin', 'btc', 'ethereum', 'eth', 'binance', 'mercado bitcoin', 'foxbit'] },
      { id: 'poupanca', name: 'Poupança', icon: '🐷', keywords: ['poupanca', 'poupança', 'economias'] }
    ]
  },
  { 
    id: 'renda_extra', 
    name: 'Renda Extra', 
    icon: '💸', 
    color: '#22C55E',
    subcategories: [
      { id: 'freelance', name: 'Freelance', icon: '💼', keywords: ['freelance', 'freela', 'trabalho extra', 'bico', 'corre', 'trampo extra'] },
      { id: 'venda', name: 'Vendas', icon: '🏷️', keywords: ['venda', 'vendas', 'vendi', 'mercado livre', 'olx', 'shopee', 'enjoei'] },
      { id: 'aluguel_recebido', name: 'Aluguel Recebido', icon: '🏠', keywords: ['aluguel recebido', 'recebi aluguel', 'inquilino'] },
      { id: 'dividendos', name: 'Dividendos', icon: '💹', keywords: ['dividendo', 'dividendos', 'proventos', 'jcp', 'juros sobre capital'] },
      { id: 'cashback', name: 'Cashback', icon: '🔙', keywords: ['cashback', 'cash back', 'reembolso', 'meliuz', 'ame', 'picpay'] }
    ]
  },
  { 
    id: 'servicos', 
    name: 'Serviços', 
    icon: '🛠️', 
    color: '#0EA5E9',
    subcategories: [
      { id: 'ajudante', name: 'Ajudante', icon: '👷', keywords: ['ajudante', 'ajudante de obra', 'ajudante geral', 'pedreiro ajudante', 'auxiliar', 'servente', 'meu ajudante', 'o ajudante', 'pro ajudante', 'paguei ajudante', 'paguei o ajudante', 'paguei meu ajudante', 'dei pro ajudante'] },
      { id: 'diarista', name: 'Diarista', icon: '🧹', keywords: ['diarista', 'faxineira', 'faxina', 'limpeza', 'empregada', 'empregada domestica', 'empregada doméstica', 'domestica', 'doméstica', 'minha diarista', 'a diarista', 'paguei diarista', 'paguei a diarista', 'paguei faxineira', 'dia de faxina', 'moça da limpeza', 'mulher da limpeza', 'senhora da limpeza'] },
      { id: 'pedreiro', name: 'Pedreiro', icon: '🧱', keywords: ['pedreiro', 'obra', 'construcao', 'construção', 'reforma', 'mestre de obra', 'mestre de obras', 'servico de pedreiro', 'serviço de pedreiro', 'paguei pedreiro', 'paguei o pedreiro', 'meu pedreiro'] },
      { id: 'eletricista', name: 'Eletricista', icon: '⚡', keywords: ['eletricista', 'eletrica', 'elétrica', 'instalacao eletrica', 'instalação elétrica', 'servico eletrico', 'serviço elétrico', 'paguei eletricista', 'paguei o eletricista'] },
      { id: 'encanador', name: 'Encanador', icon: '🔧', keywords: ['encanador', 'bombeiro hidraulico', 'bombeiro hidráulico', 'encanamento', 'vazamento', 'paguei encanador', 'paguei o encanador', 'conserto de cano', 'conserto encanamento'] },
      { id: 'jardineiro', name: 'Jardineiro', icon: '🌱', keywords: ['jardineiro', 'jardinagem', 'jardim', 'cortar grama', 'podar', 'poda', 'paisagismo', 'paguei jardineiro', 'paguei o jardineiro', 'meu jardineiro', 'o jardineiro'] },
      { id: 'pintor', name: 'Pintor', icon: '🎨', keywords: ['pintor', 'pintura', 'pintura de parede', 'pintura residencial', 'pintou', 'paguei pintor', 'paguei o pintor', 'servico de pintura', 'serviço de pintura'] },
      { id: 'marceneiro', name: 'Marceneiro', icon: '🪚', keywords: ['marceneiro', 'marcenaria', 'carpinteiro', 'moveis planejados', 'móveis planejados', 'armario', 'armário', 'paguei marceneiro'] },
      { id: 'tecnico', name: 'Técnico', icon: '🔌', keywords: ['tecnico', 'técnico', 'tecnico de tv', 'técnico de tv', 'tecnico de ar', 'técnico de ar', 'ar condicionado', 'instalacao ar', 'instalação ar', 'manutencao ar', 'manutenção ar', 'conserto', 'paguei tecnico', 'paguei técnico', 'tecnico de geladeira', 'tecnico de maquina', 'técnico de máquina'] },
      { id: 'motorista', name: 'Motorista', icon: '🚗', keywords: ['motorista', 'motorista particular', 'chofer', 'paguei motorista', 'paguei o motorista', 'meu motorista'] },
      { id: 'porteiro', name: 'Porteiro', icon: '🚪', keywords: ['porteiro', 'zelador', 'vigia', 'seguranca', 'segurança', 'paguei porteiro', 'gorjeta porteiro', 'presente porteiro'] },
      { id: 'cuidador', name: 'Cuidador', icon: '💚', keywords: ['cuidador', 'cuidadora', 'cuidador de idoso', 'cuidadora de idoso', 'acompanhante', 'enfermeira', 'enfermeiro', 'home care', 'paguei cuidador', 'paguei cuidadora'] },
      { id: 'baba', name: 'Babá', icon: '👶', keywords: ['baba', 'babá', 'baba da crianca', 'babá da criança', 'paguei baba', 'paguei babá', 'minha baba', 'a baba', 'a babá'] },
      { id: 'passadeira', name: 'Passadeira', icon: '👕', keywords: ['passadeira', 'passar roupa', 'engomadeira', 'paguei passadeira', 'roupa passada'] },
      { id: 'costureira', name: 'Costureira', icon: '🧵', keywords: ['costureira', 'costura', 'bainha', 'ajuste', 'roupa ajustada', 'paguei costureira', 'servico costura', 'serviço costura'] },
      { id: 'personal', name: 'Personal', icon: '🏃', keywords: ['personal', 'personal trainer', 'treinador', 'treino particular', 'paguei personal', 'aula personal'] },
      { id: 'professor_particular', name: 'Professor Particular', icon: '📚', keywords: ['professor particular', 'aula particular', 'reforco', 'reforço', 'aula de reforco', 'aula de reforço', 'explicador', 'paguei professor', 'paguei aula'] },
      { id: 'piscineiro', name: 'Piscineiro', icon: '🏊', keywords: ['piscineiro', 'piscina', 'limpeza piscina', 'manutencao piscina', 'manutenção piscina', 'paguei piscineiro'] },
      { id: 'seguranca_particular', name: 'Segurança', icon: '🛡️', keywords: ['seguranca particular', 'segurança particular', 'guarda', 'vigia particular', 'ronda', 'paguei seguranca', 'paguei segurança'] },
      { id: 'servico_geral', name: 'Serviço Geral', icon: '🔨', keywords: ['servico geral', 'serviço geral', 'manutencao geral', 'manutenção geral', 'marido de aluguel', 'faz tudo', 'reparos', 'consertos', 'paguei servico', 'paguei serviço', 'chamei alguem', 'chamei alguém'] }
    ]
  },
  { 
    id: 'outros', 
    name: 'Outros', 
    icon: '📦', 
    color: '#6B7280',
    subcategories: [
      { id: 'outros_geral', name: 'Outros', icon: '📦', keywords: ['outro', 'outros', 'diversos', 'variado', 'geral', 'nao sei', 'não sei'] },
      { id: 'doacao', name: 'Doação', icon: '❤️', keywords: ['doacao', 'doação', 'caridade', 'ajuda', 'dizimo', 'dízimo', 'oferta', 'igreja', 'contribuicao', 'contribuição', 'esmola', 'ajudei', 'dei para', 'doei', 'vaquinha', 'crowdfunding'] },
      { id: 'imprevisto', name: 'Imprevisto', icon: '⚠️', keywords: ['imprevisto', 'emergencia', 'emergência', 'urgente', 'urgencia', 'urgência', 'inesperado', 'surpresa', 'nao planejado', 'não planejado'] },
      { id: 'gorjeta', name: 'Gorjeta', icon: '💵', keywords: ['gorjeta', 'tip', 'caixinha', 'troco', 'agrado', 'dei de gorjeta', 'deixei de gorjeta', 'pro garcom', 'pro garçom', 'pro entregador'] },
      { id: 'multa', name: 'Multa', icon: '🚨', keywords: ['multa', 'multa de transito', 'multa de trânsito', 'infracao', 'infração', 'auto de infracao', 'auto de infração', 'radar', 'blitz'] },
      { id: 'apostas', name: 'Apostas/Jogos', icon: '🎰', keywords: ['aposta', 'apostas', 'jogo', 'loteria', 'mega sena', 'lotofacil', 'lotofácil', 'quina', 'bet', 'bets', 'apostei', 'joguei', 'cassino', 'bingo', 'rifa', 'bolao', 'bolão'] }
    ]
  }
];

const REGIONAL_SYNONYMS = {
  'bodega': { categoryId: 'alimentacao', subcategoryId: 'mercado' },
  'venda': { categoryId: 'alimentacao', subcategoryId: 'mercado' },
  'vendinha': { categoryId: 'alimentacao', subcategoryId: 'mercado' },
  'mercadinho': { categoryId: 'alimentacao', subcategoryId: 'mercado' },
  'armazem': { categoryId: 'alimentacao', subcategoryId: 'mercado' },
  'quentinha': { categoryId: 'alimentacao', subcategoryId: 'marmita' },
  'marmitex': { categoryId: 'alimentacao', subcategoryId: 'marmita' },
  'rango': { categoryId: 'alimentacao', subcategoryId: 'restaurante' },
  'boia': { categoryId: 'alimentacao', subcategoryId: 'marmita' },
  'bergamota': { categoryId: 'alimentacao', subcategoryId: 'mercado' },
  'pokan': { categoryId: 'alimentacao', subcategoryId: 'mercado' },
  'mimosa': { categoryId: 'alimentacao', subcategoryId: 'mercado' },
  'corre': { categoryId: 'renda_extra', subcategoryId: 'freelance' },
  'trampo': { categoryId: 'salario', subcategoryId: 'salario_mensal' },
  'role': { categoryId: 'lazer', subcategoryId: 'passeio' },
  'rolezinho': { categoryId: 'lazer', subcategoryId: 'passeio' },
  'birita': { categoryId: 'alimentacao', subcategoryId: 'bebidas' },
  'breja': { categoryId: 'alimentacao', subcategoryId: 'bebidas' },
  'gelada': { categoryId: 'alimentacao', subcategoryId: 'bebidas' },
  'dogao': { categoryId: 'alimentacao', subcategoryId: 'lanche' },
  'xis': { categoryId: 'alimentacao', subcategoryId: 'lanche' },
  'padoca': { categoryId: 'alimentacao', subcategoryId: 'cafe' },
  'guri': { categoryId: 'filhos', subcategoryId: 'brinquedos' },
  'guria': { categoryId: 'filhos', subcategoryId: 'brinquedos' },
  'piazinho': { categoryId: 'filhos', subcategoryId: 'brinquedos' },
  'gurizada': { categoryId: 'filhos', subcategoryId: 'brinquedos' },
  'ajudante': { categoryId: 'servicos', subcategoryId: 'ajudante' },
  'diarista': { categoryId: 'servicos', subcategoryId: 'diarista' },
  'faxineira': { categoryId: 'servicos', subcategoryId: 'diarista' },
  'faxina': { categoryId: 'servicos', subcategoryId: 'diarista' },
  'empregada': { categoryId: 'servicos', subcategoryId: 'diarista' },
  'domestica': { categoryId: 'servicos', subcategoryId: 'diarista' },
  'pedreiro': { categoryId: 'servicos', subcategoryId: 'pedreiro' },
  'eletricista': { categoryId: 'servicos', subcategoryId: 'eletricista' },
  'encanador': { categoryId: 'servicos', subcategoryId: 'encanador' },
  'jardineiro': { categoryId: 'servicos', subcategoryId: 'jardineiro' },
  'pintor': { categoryId: 'servicos', subcategoryId: 'pintor' },
  'marceneiro': { categoryId: 'servicos', subcategoryId: 'marceneiro' },
  'carpinteiro': { categoryId: 'servicos', subcategoryId: 'marceneiro' },
  'tecnico': { categoryId: 'servicos', subcategoryId: 'tecnico' },
  'porteiro': { categoryId: 'servicos', subcategoryId: 'porteiro' },
  'zelador': { categoryId: 'servicos', subcategoryId: 'porteiro' },
  'cuidador': { categoryId: 'servicos', subcategoryId: 'cuidador' },
  'cuidadora': { categoryId: 'servicos', subcategoryId: 'cuidador' },
  'baba': { categoryId: 'servicos', subcategoryId: 'baba' },
  'passadeira': { categoryId: 'servicos', subcategoryId: 'passadeira' },
  'costureira': { categoryId: 'servicos', subcategoryId: 'costureira' },
  'personal': { categoryId: 'servicos', subcategoryId: 'personal' },
  'piscineiro': { categoryId: 'servicos', subcategoryId: 'piscineiro' },
  'reforma': { categoryId: 'servicos', subcategoryId: 'pedreiro' },
  'obra': { categoryId: 'servicos', subcategoryId: 'pedreiro' },
  'conserto': { categoryId: 'servicos', subcategoryId: 'servico_geral' },
  'reparo': { categoryId: 'servicos', subcategoryId: 'servico_geral' },
  'manutencao': { categoryId: 'servicos', subcategoryId: 'servico_geral' },
  'gorjeta': { categoryId: 'outros', subcategoryId: 'gorjeta' },
  'caixinha': { categoryId: 'outros', subcategoryId: 'gorjeta' },
  'loteria': { categoryId: 'outros', subcategoryId: 'apostas' },
  'aposta': { categoryId: 'outros', subcategoryId: 'apostas' },
  'bet': { categoryId: 'outros', subcategoryId: 'apostas' },
  'multa': { categoryId: 'outros', subcategoryId: 'multa' }
};

const ABBREVIATION_PATTERNS = [
  { pattern: /luz\s*(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[\s\/]*(\d{2,4})?/i, categoryId: 'moradia', subcategoryId: 'luz' },
  { pattern: /energia\s*(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[\s\/]*(\d{2,4})?/i, categoryId: 'moradia', subcategoryId: 'luz' },
  { pattern: /agua\s*(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[\s\/]*(\d{2,4})?/i, categoryId: 'moradia', subcategoryId: 'agua' },
  { pattern: /água\s*(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[\s\/]*(\d{2,4})?/i, categoryId: 'moradia', subcategoryId: 'agua' },
  { pattern: /internet\s*(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[\s\/]*(\d{2,4})?/i, categoryId: 'moradia', subcategoryId: 'internet' },
  { pattern: /gas\s*(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[\s\/]*(\d{2,4})?/i, categoryId: 'moradia', subcategoryId: 'gas' },
  { pattern: /gás\s*(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[\s\/]*(\d{2,4})?/i, categoryId: 'moradia', subcategoryId: 'gas' },
  { pattern: /ipva\s*(\d{4})?/i, categoryId: 'transporte', subcategoryId: 'documentacao_veiculo' },
  { pattern: /iptu\s*(\d{4})?/i, categoryId: 'moradia', subcategoryId: 'iptu' },
  { pattern: /licenciamento\s*(\d{4})?/i, categoryId: 'transporte', subcategoryId: 'documentacao_veiculo' },
  { pattern: /crlv\s*(\d{4})?/i, categoryId: 'transporte', subcategoryId: 'documentacao_veiculo' },
  { pattern: /seguro\s*(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[\s\/]*(\d{2,4})?/i, categoryId: 'transporte', subcategoryId: 'seguro_veiculo' },
  { pattern: /aluguel\s*(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[\s\/]*(\d{2,4})?/i, categoryId: 'moradia', subcategoryId: 'aluguel' },
  { pattern: /condominio\s*(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[\s\/]*(\d{2,4})?/i, categoryId: 'moradia', subcategoryId: 'aluguel' },
  { pattern: /condomínio\s*(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[\s\/]*(\d{2,4})?/i, categoryId: 'moradia', subcategoryId: 'aluguel' },
  { pattern: /netflix\s*(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[\s\/]*(\d{2,4})?/i, categoryId: 'moradia', subcategoryId: 'netflix' },
  { pattern: /spotify\s*(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[\s\/]*(\d{2,4})?/i, categoryId: 'moradia', subcategoryId: 'spotify' }
];

const ESTABLISHMENT_PATTERNS = [
  { pattern: /mercado\s+d[oa]\s+(\w+)/i, categoryId: 'alimentacao', subcategoryId: 'mercado' },
  { pattern: /supermercado\s+(\w+)/i, categoryId: 'alimentacao', subcategoryId: 'mercado' },
  { pattern: /padaria\s+d[oa]\s+(\w+)/i, categoryId: 'alimentacao', subcategoryId: 'cafe' },
  { pattern: /padaria\s+(\w+)/i, categoryId: 'alimentacao', subcategoryId: 'cafe' },
  { pattern: /oficina\s+d[oa]\s+(\w+)/i, categoryId: 'transporte', subcategoryId: 'manutencao_veiculo' },
  { pattern: /mecanico\s+d[oa]\s+(\w+)/i, categoryId: 'transporte', subcategoryId: 'manutencao_veiculo' },
  { pattern: /mecânico\s+d[oa]\s+(\w+)/i, categoryId: 'transporte', subcategoryId: 'manutencao_veiculo' },
  { pattern: /lava\s*jato\s+d[oa]\s+(\w+)/i, categoryId: 'transporte', subcategoryId: 'lavagem' },
  { pattern: /restaurante\s+d[oa]\s+(\w+)/i, categoryId: 'alimentacao', subcategoryId: 'restaurante' },
  { pattern: /bar\s+d[oa]\s+(\w+)/i, categoryId: 'alimentacao', subcategoryId: 'bebidas' },
  { pattern: /lanchonete\s+d[oa]\s+(\w+)/i, categoryId: 'alimentacao', subcategoryId: 'lanche' },
  { pattern: /pizzaria\s+d[oa]\s+(\w+)/i, categoryId: 'alimentacao', subcategoryId: 'lanche' },
  { pattern: /farmacia\s+d[oa]\s+(\w+)/i, categoryId: 'saude', subcategoryId: 'farmacia' },
  { pattern: /farmácia\s+d[oa]\s+(\w+)/i, categoryId: 'saude', subcategoryId: 'farmacia' },
  { pattern: /salao\s+d[oa]\s+(\w+)/i, categoryId: 'compras', subcategoryId: 'beleza' },
  { pattern: /salão\s+d[oa]\s+(\w+)/i, categoryId: 'compras', subcategoryId: 'beleza' },
  { pattern: /barbearia\s+d[oa]\s+(\w+)/i, categoryId: 'compras', subcategoryId: 'beleza' },
  { pattern: /pet\s*shop\s+d[oa]\s+(\w+)/i, categoryId: 'pets', subcategoryId: 'racao' },
  { pattern: /veterinario\s+d[oa]\s+(\w+)/i, categoryId: 'pets', subcategoryId: 'veterinario' },
  { pattern: /veterinário\s+d[oa]\s+(\w+)/i, categoryId: 'pets', subcategoryId: 'veterinario' },
  { pattern: /seu\s+(\w+)/i, categoryId: null, subcategoryId: null },
  { pattern: /dona\s+(\w+)/i, categoryId: null, subcategoryId: null },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?ajudante/i, categoryId: 'servicos', subcategoryId: 'ajudante' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?diarista/i, categoryId: 'servicos', subcategoryId: 'diarista' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?faxineira/i, categoryId: 'servicos', subcategoryId: 'diarista' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?pedreiro/i, categoryId: 'servicos', subcategoryId: 'pedreiro' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?eletricista/i, categoryId: 'servicos', subcategoryId: 'eletricista' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?encanador/i, categoryId: 'servicos', subcategoryId: 'encanador' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?jardineiro/i, categoryId: 'servicos', subcategoryId: 'jardineiro' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?pintor/i, categoryId: 'servicos', subcategoryId: 'pintor' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?marceneiro/i, categoryId: 'servicos', subcategoryId: 'marceneiro' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?tecnico/i, categoryId: 'servicos', subcategoryId: 'tecnico' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?técnico/i, categoryId: 'servicos', subcategoryId: 'tecnico' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?bab[aá]/i, categoryId: 'servicos', subcategoryId: 'baba' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?cuidador/i, categoryId: 'servicos', subcategoryId: 'cuidador' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?cuidadora/i, categoryId: 'servicos', subcategoryId: 'cuidador' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?personal/i, categoryId: 'servicos', subcategoryId: 'personal' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?porteiro/i, categoryId: 'servicos', subcategoryId: 'porteiro' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?zelador/i, categoryId: 'servicos', subcategoryId: 'porteiro' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?costureira/i, categoryId: 'servicos', subcategoryId: 'costureira' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?piscineiro/i, categoryId: 'servicos', subcategoryId: 'piscineiro' },
  { pattern: /(?:paguei|dei\s+(?:pro?|para?\s+[oa]?))\s*(?:meu\s+|minha\s+|o\s+|a\s+)?motorista/i, categoryId: 'servicos', subcategoryId: 'motorista' },
  { pattern: /servico\s+d[oa]\s+(\w+)/i, categoryId: 'servicos', subcategoryId: 'servico_geral' },
  { pattern: /serviço\s+d[oa]\s+(\w+)/i, categoryId: 'servicos', subcategoryId: 'servico_geral' },
  { pattern: /marido\s+de\s+aluguel/i, categoryId: 'servicos', subcategoryId: 'servico_geral' },
  { pattern: /faz\s+tudo/i, categoryId: 'servicos', subcategoryId: 'servico_geral' }
];

const normalizeText = (text) => {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/r\$\s*/g, '')
    .replace(/\d+[.,]\d{2}/g, '')
    .replace(/\d+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const normalizeTextKeepNumbers = (text) => {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
};

const checkAbbreviationPatterns = (text, categories) => {
  const normalizedText = normalizeTextKeepNumbers(text);
  
  for (const abbr of ABBREVIATION_PATTERNS) {
    if (abbr.pattern.test(normalizedText)) {
      const category = categories.find(c => c.id === abbr.categoryId);
      if (category) {
        const subcategory = category.subcategories?.find(s => s.id === abbr.subcategoryId);
        if (subcategory) {
          return {
            category: {
              id: category.id,
              name: category.name,
              icon: category.icon,
              color: category.color
            },
            subcategory: {
              id: subcategory.id,
              name: subcategory.name,
              icon: subcategory.icon
            },
            matchedKeyword: text.match(abbr.pattern)?.[0] || '',
            confidence: 95,
            matchType: 'abbreviation'
          };
        }
      }
    }
  }
  return null;
};

const checkEstablishmentPatterns = (text, categories, userSynonyms = []) => {
  const normalizedText = normalizeTextKeepNumbers(text);
  
  for (const estab of ESTABLISHMENT_PATTERNS) {
    const match = normalizedText.match(estab.pattern);
    if (match) {
      if (estab.categoryId && estab.subcategoryId) {
        const category = categories.find(c => c.id === estab.categoryId);
        if (category) {
          const subcategory = category.subcategories?.find(s => s.id === estab.subcategoryId);
          if (subcategory) {
            return {
              category: {
                id: category.id,
                name: category.name,
                icon: category.icon,
                color: category.color
              },
              subcategory: {
                id: subcategory.id,
                name: subcategory.name,
                icon: subcategory.icon
              },
              matchedKeyword: match[0],
              confidence: 85,
              matchType: 'establishment'
            };
          }
        }
      }
    }
  }
  return null;
};

const checkRegionalSynonyms = (text, categories) => {
  const normalizedText = normalizeText(text);
  const words = normalizedText.split(/\s+/);
  
  for (const word of words) {
    const synonym = REGIONAL_SYNONYMS[word];
    if (synonym) {
      const category = categories.find(c => c.id === synonym.categoryId);
      if (category) {
        const subcategory = category.subcategories?.find(s => s.id === synonym.subcategoryId);
        if (subcategory) {
          return {
            category: {
              id: category.id,
              name: category.name,
              icon: category.icon,
              color: category.color
            },
            subcategory: {
              id: subcategory.id,
              name: subcategory.name,
              icon: subcategory.icon
            },
            matchedKeyword: word,
            confidence: 90,
            matchType: 'regional_synonym'
          };
        }
      }
    }
  }
  return null;
};

const checkUserSynonyms = async (uid, text, categories) => {
  try {
    const userSynonyms = await getUserSynonyms(uid);
    const normalizedText = normalizeText(text);
    
    for (const synonym of userSynonyms) {
      const normalizedSynonym = normalizeText(synonym.termo);
      if (normalizedText.includes(normalizedSynonym)) {
        const category = categories.find(c => c.id === synonym.categoriaId);
        if (category) {
          const subcategory = category.subcategories?.find(s => s.id === synonym.subcategoriaId);
          return {
            category: {
              id: category.id,
              name: category.name,
              icon: category.icon,
              color: category.color
            },
            subcategory: subcategory ? {
              id: subcategory.id,
              name: subcategory.name,
              icon: subcategory.icon
            } : null,
            matchedKeyword: synonym.termo,
            confidence: 100,
            matchType: 'user_learned'
          };
        }
      }
    }
    return null;
  } catch (error) {
    console.error('Erro ao verificar sinônimos do usuário:', error);
    return null;
  }
};

const findCategoryByKeyword = (text, categories) => {
  const normalizedText = normalizeText(text);
  const words = normalizedText.split(/\s+/);
  
  const allMatches = [];
  
  for (const category of categories) {
    if (!category.subcategories) continue;
    
    for (const subcategory of category.subcategories) {
      if (!subcategory.keywords) continue;
      
      for (const keyword of subcategory.keywords) {
        const normalizedKeyword = normalizeText(keyword);
        
        if (normalizedText.includes(normalizedKeyword)) {
          const isExactWord = words.includes(normalizedKeyword);
          const keywordLength = normalizedKeyword.length;
          
          let confidence = 60;
          if (isExactWord) {
            confidence = 80;
          }
          if (keywordLength > 5) {
            confidence += 10;
          }
          if (keywordLength > 8) {
            confidence += 10;
          }
          
          allMatches.push({
            category: {
              id: category.id,
              name: category.name,
              icon: category.icon,
              color: category.color
            },
            subcategory: {
              id: subcategory.id,
              name: subcategory.name,
              icon: subcategory.icon
            },
            matchedKeyword: keyword,
            keywordLength: normalizedKeyword.length,
            isExactWord,
            confidence,
            matchType: 'keyword'
          });
        }
      }
    }
  }
  
  if (allMatches.length === 0) {
    return null;
  }
  
  allMatches.sort((a, b) => {
    if (a.isExactWord && !b.isExactWord) return -1;
    if (!a.isExactWord && b.isExactWord) return 1;
    if (b.confidence !== a.confidence) return b.confidence - a.confidence;
    return b.keywordLength - a.keywordLength;
  });
  
  const best = allMatches[0];
  delete best.keywordLength;
  delete best.isExactWord;
  return best;
};

const getUserCategories = async (uid) => {
  try {
    const customCategories = await dataLayer.getCustomCategories(uid);
    
    const mergedCategories = [...DEFAULT_CATEGORIES];
    
    for (const custom of customCategories) {
      if (custom.parentCategoryId) {
        const parentIndex = mergedCategories.findIndex(c => c.id === custom.parentCategoryId);
        if (parentIndex !== -1) {
          if (!mergedCategories[parentIndex].subcategories) {
            mergedCategories[parentIndex].subcategories = [];
          }
          mergedCategories[parentIndex].subcategories.push({
            id: custom.id,
            name: custom.name,
            icon: custom.icon || '📦',
            keywords: custom.keywords || [],
            custom: true
          });
        }
      } else {
        mergedCategories.push({
          id: custom.id,
          name: custom.name,
          icon: custom.icon || '📦',
          color: custom.color || '#6B7280',
          subcategories: custom.subcategories || [],
          custom: true
        });
      }
    }
    
    return mergedCategories;
  } catch (error) {
    throw error;
  }
};

const getCategoriesFlat = async (uid) => {
  const categories = await getUserCategories(uid);
  return categories.map(cat => ({
    id: cat.id,
    name: cat.name,
    icon: cat.icon,
    color: cat.color,
    isDefault: !cat.custom
  }));
};

const getSubcategories = async (uid, categoryId) => {
  const categories = await getUserCategories(uid);
  const category = categories.find(c => c.id === categoryId);
  return category?.subcategories || [];
};

const createCategory = async (uid, categoryData) => {
  try {
    const { name, icon, color, parentCategoryId, keywords } = categoryData;
    
    const category = {
      name,
      icon: icon || '📦',
      color: color || '#6B7280',
      parentCategoryId: parentCategoryId || null,
      keywords: keywords || [],
      custom: true,
      createdAt: new Date().toISOString()
    };

    const result = await dataLayer.createCategory(uid, category);
    return { id: result.id, ...category };
  } catch (error) {
    throw error;
  }
};

const createSubcategory = async (uid, parentCategoryId, subcategoryData) => {
  try {
    const { name, icon, keywords } = subcategoryData;
    
    const subcategory = {
      name,
      icon: icon || '📦',
      parentCategoryId,
      keywords: keywords || [],
      custom: true,
      createdAt: new Date().toISOString()
    };

    const result = await dataLayer.createCategory(uid, subcategory);
    return { id: result.id, ...subcategory };
  } catch (error) {
    throw error;
  }
};

const deleteCategory = async (uid, categoryId) => {
  try {
    await dataLayer.deleteCategory(uid, categoryId);
  } catch (error) {
    throw error;
  }
};

const updateCategory = async (uid, categoryId, updates) => {
  try {
    if (!dataLayer.updateCategory) {
      const existing = await dataLayer.getCustomCategories(uid);
      const cat = existing.find(c => c.id === categoryId);
      if (cat) {
        await dataLayer.deleteCategory(uid, categoryId);
        const updated = { ...cat, ...updates, id: categoryId };
        delete updated.id;
        const result = await dataLayer.createCategory(uid, updated);
        return { id: result.id, ...updated };
      }
    }
    return await dataLayer.updateCategory(uid, categoryId, updates);
  } catch (error) {
    throw error;
  }
};

const getUserSynonyms = async (uid) => {
  try {
    if (dataLayer.isUsingMock()) {
      return [];
    }
    
    const { db } = require('../config/firebase');
    const snapshot = await db()
      .collection('user_synonyms')
      .doc(uid)
      .collection('items')
      .orderBy('usageCount', 'desc')
      .limit(100)
      .get();
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error('Erro ao obter sinônimos do usuário:', error);
    return [];
  }
};

const saveUserSynonym = async (uid, termo, categoriaId, subcategoriaId = null) => {
  try {
    if (dataLayer.isUsingMock()) {
      console.log(`📝 [MOCK] Sinônimo salvo: "${termo}" -> ${categoriaId}/${subcategoriaId}`);
      return { success: true };
    }
    
    const { db } = require('../config/firebase');
    const normalizedTermo = normalizeText(termo);
    
    const existingSnapshot = await db()
      .collection('user_synonyms')
      .doc(uid)
      .collection('items')
      .where('termoNormalizado', '==', normalizedTermo)
      .limit(1)
      .get();
    
    if (!existingSnapshot.empty) {
      const existingDoc = existingSnapshot.docs[0];
      await existingDoc.ref.update({
        categoriaId,
        subcategoriaId,
        usageCount: (existingDoc.data().usageCount || 0) + 1,
        updatedAt: new Date().toISOString()
      });
      console.log(`📝 Sinônimo atualizado: "${termo}" -> ${categoriaId}/${subcategoriaId}`);
    } else {
      await db()
        .collection('user_synonyms')
        .doc(uid)
        .collection('items')
        .add({
          termo,
          termoNormalizado: normalizedTermo,
          categoriaId,
          subcategoriaId,
          usageCount: 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      console.log(`📝 Sinônimo criado: "${termo}" -> ${categoriaId}/${subcategoriaId}`);
    }
    
    return { success: true };
  } catch (error) {
    console.error('Erro ao salvar sinônimo do usuário:', error);
    return { success: false, error: error.message };
  }
};

const learnFromCorrection = async (uid, originalText, correctedCategoryId, correctedSubcategoryId = null) => {
  try {
    const normalizedText = normalizeText(originalText);
    const words = normalizedText.split(/\s+/).filter(w => w.length > 3);
    
    if (words.length === 0) {
      return { success: false, message: 'Texto muito curto para aprender' };
    }
    
    const relevantWords = words.filter(word => {
      const isStopWord = ['gastei', 'paguei', 'comprei', 'reais', 'com', 'para', 'hoje', 'ontem'].includes(word);
      return !isStopWord;
    });
    
    if (relevantWords.length > 0) {
      const termoAprender = relevantWords.join(' ');
      await saveUserSynonym(uid, termoAprender, correctedCategoryId, correctedSubcategoryId);
      return { success: true, learned: termoAprender };
    }
    
    return { success: false, message: 'Nenhum termo relevante encontrado' };
  } catch (error) {
    console.error('Erro ao aprender correção:', error);
    return { success: false, error: error.message };
  }
};

const detectCategoryFromText = async (uid, text) => {
  try {
    const categories = await getUserCategories(uid);
    
    const userMatch = await checkUserSynonyms(uid, text, categories);
    if (userMatch) {
      console.log(`🎯 Categoria detectada por aprendizado: ${userMatch.category.name} (confiança: ${userMatch.confidence}%)`);
      return userMatch;
    }
    
    const abbrMatch = checkAbbreviationPatterns(text, categories);
    if (abbrMatch) {
      console.log(`🎯 Categoria detectada por abreviação: ${abbrMatch.category.name} (confiança: ${abbrMatch.confidence}%)`);
      return abbrMatch;
    }
    
    const regionalMatch = checkRegionalSynonyms(text, categories);
    if (regionalMatch) {
      console.log(`🎯 Categoria detectada por sinônimo regional: ${regionalMatch.category.name} (confiança: ${regionalMatch.confidence}%)`);
      return regionalMatch;
    }
    
    const establishmentMatch = checkEstablishmentPatterns(text, categories);
    if (establishmentMatch) {
      console.log(`🎯 Categoria detectada por estabelecimento: ${establishmentMatch.category.name} (confiança: ${establishmentMatch.confidence}%)`);
      return establishmentMatch;
    }
    
    const keywordMatch = findCategoryByKeyword(text, categories);
    if (keywordMatch) {
      console.log(`🎯 Categoria detectada por keyword: ${keywordMatch.category.name} (confiança: ${keywordMatch.confidence}%)`);
      return keywordMatch;
    }
    
    return null;
  } catch (error) {
    console.error('Erro ao detectar categoria:', error);
    return null;
  }
};

const isLowConfidenceMatch = (match) => {
  if (!match) return true;
  return match.confidence < 60;
};

const formatLowConfidenceQuestion = (text, topCategories) => {
  const categoriesText = topCategories
    .slice(0, 5)
    .map((cat, i) => `${i + 1}️⃣ ${cat.icon} ${cat.name}`)
    .join('\n');
  
  return `🤔 Não reconheci bem "${text}".\n\nEm qual categoria você quer registrar?\n\n${categoriesText}\n\n6️⃣ Outra categoria`;
};

module.exports = {
  getUserCategories,
  getCategoriesFlat,
  getSubcategories,
  createCategory,
  createSubcategory,
  deleteCategory,
  updateCategory,
  detectCategoryFromText,
  findCategoryByKeyword,
  normalizeText,
  normalizeTextKeepNumbers,
  isLowConfidenceMatch,
  formatLowConfidenceQuestion,
  getUserSynonyms,
  saveUserSynonym,
  learnFromCorrection,
  checkAbbreviationPatterns,
  checkRegionalSynonyms,
  checkEstablishmentPatterns,
  checkUserSynonyms,
  DEFAULT_CATEGORIES,
  REGIONAL_SYNONYMS,
  ABBREVIATION_PATTERNS,
  ESTABLISHMENT_PATTERNS
};
