# MarcaAi - Sistema Financeiro Inteligente

## Visão Geral
Sistema de gestão financeira pessoal com IA para interpretação de linguagem natural via WhatsApp. O usuário pode registrar transações usando frases naturais como "paguei meu ajudante 50 reais".

## Arquitetura

### Backend (Node.js/Express)
- **Porta**: 3001
- **Firebase**: Autenticação e banco de dados Firestore
- **Mini IA**: Sistema de NLP para interpretar comandos em português

### Frontend (Next.js)
- Interface web para visualização de transações e relatórios
- Dashboard com gráficos e insights

### Integrações
- WhatsApp (Twilio)
- Push Notifications
- Transcrição de áudio (Deepgram)

## Estrutura do Projeto

```
/backend
  /src
    /mini_ia          # Sistema de IA para interpretação de linguagem natural
      - index.js      # Ponto de entrada da IA com integração de aprendizado
      - intentRecognizer.js    # Reconhecimento de intenções
      - entityExtractor.js     # Extração de entidades (valores, categorias, serviços)
      - actionMapper.js        # Mapeamento de ações
    /services         # Serviços de negócio
    /controllers      # Controladores de rotas
    /routes           # Definição de rotas da API
    /config           # Configurações (Firebase, CORS)
    - server.js       # Servidor Express

/frontend
  /app               # Páginas Next.js (App Router)
  /components        # Componentes React
  /contexts          # Contextos React (Auth, Theme, Toast)
  /lib               # Utilitários e API client
```

## Mini IA - Melhorias Implementadas (Dezembro 2025)

### Problema Original
A IA não conseguia categorizar corretamente frases como "paguei meu ajudante 50 reais" - ficava colocando em categorias erradas como "financeiro" ou "cartão de crédito".

### Solução Implementada

1. **Priorização de Serviços no EntityExtractor**
   - Novo mapeamento `servicoMapeamento` com 20+ tipos de serviços
   - Método `extrairServicoComPrioridade()` que identifica serviços ANTES de categorias genéricas
   - Sistema de pontuação de confiança (70-100%) baseado em contexto

2. **Expansão de Padrões no IntentRecognizer**
   - Novos verbos: mandei, transferi, passei, acertei, quitei
   - Padrões específicos para pagamento de serviços
   - Suporte a variações brasileiras: "dei pro", "mandei pix pro"

3. **Integração com LearningService**
   - IA aprende com as escolhas dos usuários
   - Método `interpretarComAprendizado(texto, uid)` consulta sinônimos aprendidos
   - Confiança de 90% para categorias aprendidas do usuário

4. **ActionMapper Atualizado**
   - Suporte a `subcategoria` para precisão na categorização
   - Metadados de match (tipo e confiança)

### Categorias de Serviços Suportadas
- ajudante, diarista, pedreiro, eletricista, encanador
- jardineiro, pintor, marceneiro, técnico, motorista
- porteiro, cuidador, babá, passadeira, costureira
- personal, professor_particular, piscineiro, segurança

### Exemplos de Frases que Agora Funcionam
| Frase | Categoria | Subcategoria | Confiança |
|-------|-----------|--------------|-----------|
| "paguei meu ajudante 50 reais" | servicos | ajudante | 100% |
| "dei 100 reais pra diarista" | servicos | diarista | 100% |
| "mandei pix de 80 pro jardineiro" | servicos | jardineiro | 100% |
| "acertei o eletricista 250 reais" | servicos | eletricista | 100% |

## Variáveis de Ambiente Necessárias

### Firebase (Obrigatórias para produção)
- `FIREBASE_PROJECT_ID`
- `FIREBASE_PRIVATE_KEY`
- `FIREBASE_CLIENT_EMAIL`

### Twilio WhatsApp
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_WHATSAPP_NUMBER`

### Push Notifications
- `VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`

### Outros
- `DEEPGRAM_API_KEY` (transcrição de áudio)

## Workflows Configurados
- **Backend API**: `cd backend && npm start` (porta 3001)

## Próximos Passos Sugeridos
1. Adicionar mais variações regionais brasileiras
2. Implementar feedback visual quando IA aprende nova categoria
3. Criar painel de administração para ver categorias aprendidas
4. Adicionar suporte a correção de categorização pelo usuário

## Preferências do Projeto
- Linguagem: Português brasileiro
- Framework Backend: Express.js
- Framework Frontend: Next.js
- Banco de dados: Firebase Firestore
- Estilo: Funcional, modular
