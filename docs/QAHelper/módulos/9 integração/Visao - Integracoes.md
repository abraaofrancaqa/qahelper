---
tipo: modulo-overview
sistema: QA Helper
modulo: Integrações e Automação
aliases:
  - Integrações
  - 09-Integracoes-e-Automacao
  - Visão Integrações
status: em-desenvolvimento
tags:
  - qa-helper
  - modulo
  - integracoes
  - automacao
---

# Visão Geral — Integrações e Automação

## Objetivo do Módulo
Centralizar o catálogo de endpoints do sistema sob teste ([[APIs do Sistema]]) e a configuração de conectores, webhooks e callbacks de automação ([[Integração via API]]) para disparo de [[Ciclos de Testes]] e importação de resultados.

## Interconexões (Grafo)
- **Módulo pai:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos:** [[APIs do Sistema]], [[Integração via API]]
- **Integra com:** [[Visao - Testes]], [[Visao - Bugs]], [[Visao - Massa de Dados]], [[Visao - Extras]], [[Configurações]]

## Regras Gerais
- Campos descritivos usam **Markdown** como fonte da verdade (`documentacao_md`), renderizados como HTML sanitizado.
- Proibido salvar ou exportar tokens, senhas ou chaves de API em texto plano — usar apenas referências de cofre (`referencia_segredo`).
- Callbacks de automação exigem idempotência via `external_run_id` / `ciclo_id`.
- Exportação e backup de `integracoes` seguem o escopo JSON de [[Configurações]].

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + o submódulo alvo + [[Ciclos de Testes]] antes de alterar contratos de API, DTOs, webhooks ou telas.