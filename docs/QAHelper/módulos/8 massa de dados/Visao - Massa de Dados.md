---
tipo: modulo-overview
sistema: QA Helper
modulo: Massa de Dados
aliases:
  - Massa de Dados
  - 08-Massa-de-Dados
  - Visão Massa de Dados
status: em-desenvolvimento
tags:
  - qa-helper
  - modulo
  - massa-de-dados
---

# Visão Geral — Massa de Dados

## Objetivo do Módulo
Centralizar perfis de teste por ambiente e payloads JSON reutilizáveis de sandbox para acelerar a execução de testes manuais, API e mobile sem expor credenciais reais.

## Interconexões (Grafo)
- **Módulo pai:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos:** [[Usuários e Credenciais por Ambiente]], [[Coleção de Payloads & Cenários Sandbox]]
- **Integra com:** [[Visao - Testes]], [[Casos de Testes]], [[Execução de Testes]], [[Visao - Integracoes]], [[APIs do Sistema]], [[Visao - Extras]], [[Configurações]]

## Regras Gerais
- **Segurança obrigatória:** proibido armazenar senhas reais de produção, tokens, `Authorization: Bearer` ou chaves de API em texto plano no banco, em campos Markdown ou na exportação JSON.
- **Reuso:** [[Casos de Testes]] referencia payloads via `payload_ref_id`, mantendo fonte única de cenários.
- **Exportação JSON:** incluída no escopo `massa_de_dados` em [[Configurações]] com mascaramento automático de referências sensíveis.
- **UI:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges semânticos (`#10B981`, `#8B5CF6`, `#14B8A6`, `#E11D48`).

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + o submódulo alvo (+ [[APIs do Sistema]] quando envolver payloads) antes de alterar migrations, DTOs, validações JSON ou telas.