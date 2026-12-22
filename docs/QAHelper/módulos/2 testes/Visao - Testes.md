---
tipo: modulo-overview
sistema: QA Helper
modulo: Testes
aliases:
  - Testes
  - 02-Testes
  - Visão Testes
status: em-desenvolvimento
tags:
  - qa-helper
  - modulo
  - testes
---

# Visão Geral — Testes

## Objetivo do Módulo
Centralizar a modelagem, organização hierárquica, ciclos de validação, execução e regressão de testes, garantindo rastreabilidade entre requisitos, identificadores (`CT-<MOD>-<SBM>-NNN`), APIs catalogadas, automações, evidências e defeitos.

## Interconexões (Grafo)
- **Módulo pai:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos:** [[Módulos e Submódulos]], [[Casos de Testes]], [[Ciclos de Testes]], [[Execução de Testes]], [[Checklists & Suites de Regressão]]
- **Integra com:** [[Visao - Bugs]], [[Visao - Relatorios]], [[Visao - Integracoes]], [[APIs do Sistema]], [[Visao - Massa de Dados]], [[Visao - Extras]], [[Configurações]]

## Regras Gerais
- Campos de texto rico aceitam **Markdown** com persistência de `conteudo_md` e renderização HTML sanitizada.
- Códigos de caso de teste seguem o padrão **`CT-<MOD>-<SBM>-NNN`** (ex.: `CT-USR-LGN-001`), gerado de forma transacional e imutável por escopo `(sistema_id, modulo_id, submodulo_id)`.
- [[Casos de Testes]] referencia [[APIs do Sistema]] apenas por `api_id` opcional (recomendado para `tipo = API`), mantendo o catálogo centralizado em `09-Integracoes-e-Automacao`.
- [[Ciclos de Testes]] agrupam rodadas manuais, automatizadas ou híbridas por sistema, versão e ambiente, podendo disparar automações via [[Integração via API]] com idempotência por `external_run_id`.
- Falhas registradas em [[Execução de Testes]] permitem abertura direta em [[Termo de Reporte Bug]].
- Exportação e backup de `testes` seguem o escopo JSON de [[Configurações]].
- **UI:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges semânticos (`#10B981`, `#E11D48`, `#14B8A6`, `#8B5CF6`).

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + o submódulo alvo (+ [[APIs do Sistema]] quando envolver testes de API) antes de alterar contratos de API, DTOs, callbacks de automação ou telas.