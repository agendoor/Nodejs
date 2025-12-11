# MarcaAI - Sistema de Gestão Financeira via WhatsApp

## Visão Geral
Sistema de gestão financeira pessoal integrado com WhatsApp que permite registrar transações (despesas e receitas) através de linguagem natural.

## Estrutura do Projeto

```
Marcaai/
├── backend/                 # API Node.js
│   └── src/
│       ├── mini_ia/         # Motor de IA para processamento de linguagem natural
│       │   ├── intentRecognizer.js   # Reconhecimento de intenções
│       │   ├── entityExtractor.js    # Extração de entidades (valores, categorias, etc.)
│       │   ├── actionMapper.js       # Mapeamento de ações
│       │   └── teste_classificacao.js # Testes de classificação
│       ├── controllers/     # Controladores das rotas
│       ├── services/        # Lógica de negócio
│       ├── routes/          # Definição de rotas
│       └── middlewares/     # Middlewares de autenticação, etc.
└── frontend/                # Next.js frontend
    ├── app/                 # Páginas da aplicação
    ├── components/          # Componentes React
    └── lib/                 # Utilitários e configurações
```

## Alterações Recentes (11/12/2025)

### Correção de Classificação Receita vs Despesa
Problema: Frases como "caiu meu VA de 600" estavam sendo classificadas como DESPESA quando deveriam ser RECEITA.

Correções implementadas em `backend/src/mini_ia/entityExtractor.js`:
1. Adicionada lista de benefícios (VA, VR, VT, PLR, etc.) como indicadores fortes de receita
2. Criados padrões regex para identificar frases de entrada/receita
3. Alterada ordem de priorização: benefícios > padrões de receita > palavras-chave de receita > despesas
4. Adicionados novos serviços de receita no mapeamento (salário, freelance, comissão, etc.)
5. Flag `isReceita: true` em serviços de receita para classificação automática

Correções em `backend/src/mini_ia/intentRecognizer.js`:
1. Adicionadas palavras-chave de benefícios (VA, VR, VT, PLR, etc.)
2. Novos padrões regex para capturar frases de receita

### Tratamento de Casos Ambíguos
- Frases com "caiu" seguido de contexto de despesa (fatura, boleto, conta de luz, etc.) são classificadas corretamente como DESPESA
- Frases com "caiu" seguido de benefícios (VA, VR, salário, etc.) são classificadas corretamente como RECEITA

### Taxa de Acerto
- Receitas: 100% (13/13 frases testadas)
- Despesas: 100% (13/13 frases testadas)
- Total: 100% (26/26 frases testadas)

## Ambiente de Produção
- Backend: Render
- Frontend: Vercel
- Banco de dados: PostgreSQL (externo)

## Preferências do Usuário
- Idioma: Português (Brasil)
- Formato de valores: R$ (reais)
