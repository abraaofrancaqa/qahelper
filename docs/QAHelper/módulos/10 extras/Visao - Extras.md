---
tipo: modulo-overview
sistema: QA Helper
modulo: Extras
aliases:
  - Extras
  - 10-Extras
  - Visão Extras
  - Cadastros e Configurações
status: em-desenvolvimento
tags:
  - qa-helper
  - modulo
  - extras
  - configuracoes
---

# Visão Geral — Extras (Cadastros & Configurações)

## Objetivo do Módulo
Manter os cadastros estruturais globais (**[[Sistemas]]**, **[[Ambientes]]**, **[[Versões]]**, **[[Membros do Time]]**, **[[Dispositivos]]**) e as definições transversais de exportação JSON, backup e preferências (**[[Configurações]]**) consumidos por todos os demais módulos da SPA.

## Interconexões (Grafo)
- **Módulo pai:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos:** [[Sistemas]], [[Ambientes]], [[Versões]], [[Membros do Time]], [[Dispositivos]], [[Configurações]]
- **Consumido por:** [[Visao - Inicio]], [[Visao - Testes]], [[Visao - Bugs]], [[Visao - Atividades]], [[Visao - Anotacoes]], [[Visao - Documentos]], [[Visao - Relatorios]], [[Visao - Massa de Dados]], [[Visao - Integracoes]]

## Regras Gerais
- **Inativação lógica:** registros estruturais vinculados a testes, execuções, bugs ou documentos devem ser inativados (`ativo = false`), nunca excluídos fisicamente, preservando integridade histórica.
- **Ordenação do time:** [[Membros do Time]] ativos são listados por `id` crescente no pré-preenchimento de [[Registros de Daily]].
- **Portabilidade segura:** [[Configurações]] gerencia a exportação/backup JSON por escopo de módulo (`testes`, `bugs`, `atividades`, `anotacoes`, `documentos`, `relatorios`, `massa_de_dados`, `integracoes`, `extras`), com mascaramento automático de dados sensíveis e sem embutir binários pesados.
- **UI:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges semânticos (`#10B981`, `#E11D48`, `#14B8A6`, `#8B5CF6`).

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + o submódulo alvo antes de alterar migrations Flyway, constraints referenciais, DTOs, exportação JSON ou telas de cadastro.