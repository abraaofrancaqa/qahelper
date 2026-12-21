---
tipo: modulo-overview
sistema: QA Helper
modulo: Início
aliases:
  - Início
  - 01-Inicio
  - Visão Início
  - Visão Dashboard
status: em-desenvolvimento
tags:
  - qa-helper
  - modulo
  - inicio
  - dashboard
---

# Visão Geral — Início (Dashboard)

## Objetivo do Módulo
Servir como ponto de entrada operacional e executivo da SPA do QA Helper, consolidando KPIs em tempo real de testes, bugs, atividades e riscos com filtros globais de contexto (`Sistema`, `Versão`, `Ambiente`) e atalhos rápidos para as rotinas do dia.

## Interconexões (Grafo)
- **Módulo pai:** [[00-QA-Helper-Visao-Geral]]
- **Submódulo:** [[Dashboard]]
- **Integra com:** [[Visao - Testes]], [[Visao - Bugs]], [[Visao - Atividades]], [[Visao - anotacoes]], [[Visao - Relatorios]], [[Visao - Extras]], [[Configurações]]

## Regras Gerais
- O painel atua como camada de **leitura agregada** — criação e edição são sempre delegadas aos módulos de origem.
- Os filtros de `sistema_id`, `versao_id` e `ambiente_id` mantêm consistência cruzada em todos os KPIs, gráficos e listas rápidas.
- Ações globais no cabeçalho (**+ Cadastrar Caso de Teste** e **+ Registro de Daily**) ficam acessíveis a partir de qualquer rota da SPA.
- Segue a paleta do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges semânticos (`#10B981`, `#E11D48`, `#14B8A6`, `#8B5CF6`).

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Dashboard]] antes de alterar queries agregadas, DTOs de resumo ou componentes de KPIs/gráficos.