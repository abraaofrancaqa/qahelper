---
tipo: modulo-overview
sistema: QA Helper
modulo: Atividades
aliases:
  - Atividades
  - 04-Atividades
  - Visão Atividades
status: em-desenvolvimento
tags:
  - qa-helper
  - modulo
  - atividades
---

# Visão Geral — Atividades

## Objetivo do Módulo
Centralizar o acompanhamento operacional de tarefas e riscos do dia a dia de QA — alimentando os seletores rápidos de **Atividades** e **Pontos de atenção** em [[Registros de Daily]] e mantendo rastreabilidade com execuções, bugs, termos e releases.

## Interconexões (Grafo)
- **Módulo pai:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos:** [[Minhas Atividades]], [[Pontos de atenção]]
- **Integra com:** [[Registros de Daily]], [[Visao - Testes]], [[Ciclos de Testes]], [[Execução de Testes]], [[Visao - Bugs]], [[Listagem & Kanban de Bugs]], [[Termo de Liberação Feature]], [[Visao - Extras]], [[Configurações]]

## Regras Gerais
- Campos descritivos usam **Markdown** como fonte da verdade (`descricao_md` / `detalhes_md`), renderizados como **HTML sanitizado**.
- [[Minhas Atividades]] prioriza entregas finalizadas recentes para o botão **`Atividades`** em [[Registros de Daily]].
- [[Pontos de atenção]] prioriza itens `ABERTO` ou `EM_TRATAMENTO` por severidade para o botão **`Pontos de atenção`** em [[Registros de Daily]], podendo servir de ressalva em [[Termo de Liberação Feature]].
- **UI:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges semânticos (`#10B981`, `#8B5CF6`, `#14B8A6`, `#E11D48`).

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + o submódulo alvo + [[Registros de Daily]] antes de alterar migrations, DTOs, endpoints, filtros ou telas.