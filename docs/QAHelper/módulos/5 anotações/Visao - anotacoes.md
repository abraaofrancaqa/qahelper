---
tipo: modulo-overview
sistema: QA Helper
modulo: Anotações
aliases:
  - Anotações
  - 05-Anotacoes
  - Visão Anotações
status: em-desenvolvimento
tags:
  - qa-helper
  - modulo
  - anotacoes
---

# Visão Geral — Anotações

## Objetivo do Módulo
Centralizar os registros rápidos e contínuos do time de QA — reuniões diárias (**[[Registros de Daily]]**), notas técnicas (**[[Anotações Avulsas]]**) — conectando o dia a dia operacional às atividades, defeitos e documentos formais.

## Interconexões (Grafo)
- **Módulo pai:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos:** [[Registros de Daily]], [[Anotações Avulsas]]
- **Integra com:** [[Visao - Atividades]], [[Minhas Atividades]], [[Pontos de atenção]], [[Visao - Bugs]], [[Listagem & Kanban de Bugs]], [[Visao - Documentos]], [[Proposta de nova Feature]], [[Visao - Extras]], [[Configurações]]

## Regras Gerais
- Campos textuais usam **Markdown** como fonte da verdade (`conteudo_md`), com prévia/leitura em **HTML sanitizado**.
- [[Registros de Daily]] organiza o histórico em blocos aninhados (`YYYY` → `MM - Nome` → `DD-MM-YYYY`), pré-preenche membros ativos em ordem de `id` e oferece seletores rápidos para **Atividades** e **Pontos de atenção**.
- **UI:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges semânticos (`#10B981`, `#8B5CF6`, `#14B8A6`, `#E11D48`).

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + o submódulo alvo (+ [[Minhas Atividades]] e [[Pontos de atenção]] quando envolver Daily) antes de alterar migrations, DTOs, endpoints ou telas.