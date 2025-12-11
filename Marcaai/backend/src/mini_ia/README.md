# Mini IA - Interpretador de Linguagem Natural

## Descrição

Módulo de Inteligência Artificial interno para interpretar mensagens de usuários em linguagem natural, identificar intenções e extrair parâmetros. Funciona 100% offline, sem dependência de APIs externas.

## Instalação

O módulo já está incluído no projeto. Não requer instalação adicional de dependências.

## Uso Básico

```javascript
const miniIA = require('./mini_ia');

// Interpretar uma mensagem
const resultado = miniIA.interpretar("gastei 50 reais no mercado hoje");

console.log(resultado);
// Saída:
// {
//   "acao": "adicionar_transacao",
//   "parametros": {
//     "valor": 50,
//     "categoria": "mercado",
//     "data": { "tipo": "relativa", "valor": "hoje", "data": "2024-..." },
//     "tipo_transacao": "despesa"
//   },
//   "confianca": 0.75
// }
```

## Estrutura de Resposta

Todas as respostas seguem o formato:

```json
{
  "acao": "nome_da_acao",
  "parametros": {
    "param1": "valor1",
    "param2": "valor2"
  },
  "confianca": 0.85,
  "_meta": {
    "intencao_original": "tipo_intencao",
    "timestamp": "2024-..."
  }
}
```

### Resposta de Erro

```json
{
  "acao": "erro_interpretacao",
  "parametros": {
    "mensagem": "Não foi possível interpretar."
  }
}
```

## Ações Suportadas

| Ação | Descrição | Exemplo de Frase |
|------|-----------|------------------|
| `adicionar_transacao` | Adiciona gasto ou receita | "gastei 50 no mercado" |
| `consultar_saldo` | Consulta saldo atual | "qual meu saldo" |
| `consultar_gastos` | Consulta gastos | "quanto gastei esse mês" |
| `consultar_receitas` | Consulta receitas | "quanto recebi" |
| `listar_transacoes` | Lista transações | "mostrar minhas transações" |
| `consultar_cliente` | Busca dados de cliente | "consulta cliente 12345" |
| `criar_categoria` | Cria nova categoria | "criar categoria vestuário" |
| `gerar_relatorio` | Gera relatório | "relatório mensal" |
| `transferir` | Transfere entre contas | "transferir 100 do nubank" |
| `editar_transacao` | Edita transação | "editar transação 123" |
| `excluir_transacao` | Exclui transação | "excluir gasto 456" |
| `definir_meta` | Define meta financeira | "meta de 500 para alimentação" |
| `criar_lembrete` | Cria lembrete | "lembrar de pagar conta dia 10" |
| `mostrar_ajuda` | Mostra ajuda | "ajuda" |
| `saudacao` | Resposta a saudação | "oi", "bom dia" |

## Entidades Extraídas

- **valor**: Valores monetários (R$ 50, 100 reais, etc)
- **data**: Datas absolutas (10/12/2024) ou relativas (hoje, ontem)
- **periodo**: Períodos de tempo (esse mês, semana passada, últimos 7 dias)
- **categoria**: Categorias de transação (alimentação, transporte, etc)
- **conta**: Contas/bancos (nubank, itau, cartão, pix)
- **tipo_transacao**: Tipo (despesa ou receita)
- **descricao**: Descrição extraída da frase
- **id**: IDs numéricos

## Arquitetura

```
mini_ia/
├── index.js           # Ponto de entrada principal
├── intentRecognizer.js # Reconhecedor de intenções
├── entityExtractor.js  # Extrator de entidades
├── actionMapper.js     # Mapeador de ações
├── exemplo_uso.js      # Exemplos de uso
└── README.md          # Esta documentação
```

## Executar Exemplos

```bash
cd backend
node src/mini_ia/exemplo_uso.js
```

## Extensibilidade

Para adicionar novas intenções:

1. Edite `intentRecognizer.js` e adicione no objeto `intencoes`
2. Edite `actionMapper.js` e adicione o mapeamento correspondente
3. Se necessário, adicione novos padrões em `entityExtractor.js`
