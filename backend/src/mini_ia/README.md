# Mini IA v2.0 - Interpretador de Linguagem Natural

## Descrição

Módulo de Inteligência Artificial interno para interpretar mensagens de usuários em linguagem natural, identificar intenções e extrair parâmetros. Funciona 100% offline, sem dependência de APIs externas.

**Versão 2.0** inclui:
- Pipeline determinístico com fallback probabilístico
- Decompositor de frases longas
- Normalizador de gírias brasileiras
- Gerenciador de contexto com sliding window
- Quantizador de valores aproximados
- Base de conhecimento persistente no Firebase

## Uso Básico

```javascript
const miniIA = require('./mini_ia');

// Interpretação simples
const resultado = miniIA.interpretar("gastei 50 reais no mercado hoje");

// Processamento completo (recomendado)
const resultado = await miniIA.processar("gastei 50 no mercado", {
  sessionId: 'user123_session',
  uid: 'user123'
});
```

## Arquitetura Pipeline v2.0

```
┌─────────────────────────────────────────────────────────────────┐
│                         PIPELINE v2.0                           │
├─────────────────────────────────────────────────────────────────┤
│  Texto do Usuário                                               │
│         │                                                       │
│         ▼                                                       │
│  ┌─────────────────┐                                            │
│  │ SlangNormalizer │ → Remove gírias, ruídos, abreviações       │
│  └────────┬────────┘                                            │
│           ▼                                                     │
│  ┌──────────────────┐                                           │
│  │ PhraseDecomposer │ → Quebra frases longas em fragmentos      │
│  └────────┬─────────┘                                           │
│           ▼                                                     │
│  ┌──────────────────┐                                           │
│  │ IntentRecognizer │ → Identifica a intenção do usuário        │
│  └────────┬─────────┘                                           │
│           ▼                                                     │
│  ┌─────────────────┐                                            │
│  │ EntityExtractor │ → Extrai valor, data, categoria, etc       │
│  └────────┬────────┘                                            │
│           ▼                                                     │
│  ┌────────────────┐                                             │
│  │ ValueQuantizer │ → Trata valores aproximados                 │
│  └────────┬───────┘                                             │
│           ▼                                                     │
│  ┌────────────────┐                                             │
│  │ ContextManager │ → Completa com contexto de sessão           │
│  └────────┬───────┘                                             │
│           ▼                                                     │
│  ┌──────────────────┐                                           │
│  │ KnowledgeService │ → Fallback para base de conhecimento      │
│  └────────┬─────────┘                                           │
│           ▼                                                     │
│  ┌──────────────┐                                               │
│  │ ActionMapper │ → Mapeia para ação estruturada                │
│  └──────────────┘                                               │
└─────────────────────────────────────────────────────────────────┘
```

## Componentes Novos (v2.0)

### SlangNormalizer
Normaliza gírias e expressões brasileiras:
- "torrei" → "gastei"
- "conto" → "reais"
- Remove ruídos: "mano", "tipo", "né"

### PhraseDecomposer
Quebra frases longas e detecta múltiplas transações:
- "paguei 2 caras 150 cada" → 2 transações de 150

### ContextManager
Sliding window de 3 interações:
- Completa entidades faltantes
- Detecta referências: "isso", "de novo"

### ValueQuantizer
Trata valores aproximados:
- "uns 150" → valor aproximado, requer confirmação
- "150 cada" × 2 = 300 total

### KnowledgeService
Base de conhecimento no Firebase:
- Aprende com correções
- Busca por similaridade

## Estrutura de Resposta

```json
{
  "acao": "adicionar_transacao",
  "parametros": {
    "valor": 50,
    "categoria": "mercado",
    "tipo_transacao": "despesa"
  },
  "confianca": 85,
  "requerConfirmacao": false,
  "_pipeline": {
    "tempoProcessamento": 12,
    "usouFallback": false,
    "usouContexto": true
  }
}
```

## Ações Suportadas

| Ação | Descrição | Exemplo |
|------|-----------|---------|
| `adicionar_transacao` | Gasto ou receita | "gastei 50 no mercado" |
| `adicionar_transacoes_multiplas` | Múltiplas transações | "paguei 2 caras 150 cada" |
| `consultar_saldo` | Saldo atual | "qual meu saldo" |
| `consultar_gastos` | Gastos | "quanto gastei esse mês" |
| `consultar_receitas` | Receitas | "quanto recebi" |
| `listar_transacoes` | Lista transações | "minhas transações" |
| `transferir` | Transferência | "transferir 100 do nubank" |
| `gerar_relatorio` | Relatório | "relatório mensal" |
| `saudacao` | Saudação | "oi", "bom dia" |
| `mostrar_ajuda` | Ajuda | "ajuda" |

## Níveis de Confiança

| Confiança | Ação |
|-----------|------|
| ≥ 80% | Executa direto |
| 60-79% | Executa com aviso |
| 40-59% | Solicita confirmação |
| < 40% | Marca para revisão |

## Estrutura de Arquivos

```
mini_ia/
├── index.js            # Ponto de entrada
├── pipeline.js         # Pipeline principal v2.0
├── intentRecognizer.js # Reconhecedor de intenções
├── entityExtractor.js  # Extrator de entidades
├── actionMapper.js     # Mapeador de ações
├── phraseDecomposer.js # Decompositor de frases
├── slangNormalizer.js  # Normalizador de gírias
├── contextManager.js   # Gerenciador de contexto
├── valueQuantizer.js   # Quantizador de valores
├── knowledgeService.js # Serviço de conhecimento
├── testDataset.js      # Dataset de 200+ testes
└── README.md           # Esta documentação
```

## Testes

```javascript
const { executarTestesCompletos } = require('./mini_ia');
const resultados = await executarTestesCompletos();
```

## Firebase (Firestore)

```
/ia_patterns        → Padrões aprendidos
/ia_synonyms        → Sinônimos globais
/ia_corrections     → Correções para revisão
/ia_pending_review  → Baixa confiança
```
