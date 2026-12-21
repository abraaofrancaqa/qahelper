---
tipo: modulo-overview
sistema: QA Helper
modulo: Relatórios
aliases:
  - Relatórios
  - 07-Relatorios
  - Visão Relatórios
status: em-desenvolvimento
tags:
  - qa-helper
  - modulo
  - relatorios
---

# Visão Geral — Relatórios

## Objetivo do Módulo
Consolidar métricas, evidências, status de testes e defeitos em visões analíticas e executivas prontas para exportação, apoiando decisões de *go/no-go* e liberação de versões.

## Interconexões (Grafo)
- **Módulo pai:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos:** [[Relatório de Execução de Testes]], [[Relatório de Liberação de Versão]], [[Relatório de Bugs por Versão]]
- **Integra com:** [[Visao - Testes]], [[Casos de Testes]], [[Ciclos de Testes]], [[Execução de Testes]], [[Visao - Bugs]], [[Listagem & Kanban de Bugs]], [[Visao - Documentos]], [[Termo de Liberação Feature]], [[Termo de Reporte Bug]], [[Termo de Validação Bug]], [[Visao - Extras]], [[Configurações]]

## Regras Gerais
- **Leitura agregada:** relatórios consomem dados reais de execução, ciclos (`CT-<MOD>-<SBM>-NNN`) e bugs sem duplicar cadastros.
- **Saída limpa:** exportações (`.md` / `.pdf` / JSON) preservam a rastreabilidade sem incluir segredos, tokens ou credenciais em texto plano.
- **Exportação JSON:** incluída no escopo `relatorios` em [[Configurações]].
- **UI:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges semânticos (`#10B981`, `#E11D48`, `#14B8A6`, `#8B5CF6`).

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + o submódulo alvo + [[Ciclos de Testes]] + [[Execução de Testes]] antes de alterar queries agregadas, DTOs de exportação ou telas.