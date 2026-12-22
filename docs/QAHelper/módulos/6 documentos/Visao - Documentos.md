---
tipo: modulo-overview
sistema: QA Helper
modulo: Documentos
aliases:
  - Documentos
  - 06-Documentos
  - Visão Documentos
status: em-desenvolvimento
tags:
  - qa-helper
  - modulo
  - documentos
---

# Visão Geral — Documentos

## Objetivo do Módulo
Centralizar a geração, exportação e apresentação dos documentos e termos formais de QA a partir de **modelos fixos embutidos** (sem dependência de aba `Templates`), absorvendo o mapeamento/reporte de defeitos em **[[Termo de Reporte Bug]]** e o reteste/validação em **[[Termo de Validação Bug]]**.

## Interconexões (Grafo)
- **Módulo pai:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos:** [[Proposta de nova Feature]], [[Termo de Reporte Bug]], [[Termo de Validação Bug]], [[Termo de Liberação Feature]]
- **Integra com:** [[Visao - Testes]], [[Casos de Testes]], [[Ciclos de Testes]], [[Execução de Testes]], [[Visao - Bugs]], [[Listagem & Kanban de Bugs]], [[Evidências & Logs vinculados]], [[Visao - Anotacoes]], [[Registros de Daily]], [[Pontos de atenção]], [[Visao - Relatorios]], [[Visao - Extras]], [[Configurações]]

## Regras Gerais
- **Sem aba `Templates`:** todos os documentos e termos utilizam **modelos fixos embutidos** no sistema, preenchidos via formulário estruturado e com botão **`Copiar`** direto para a área de transferência.
- **Substituição dos submódulos de bug:** como não existem mais `Termo de Report Bug` nem `Termo de Liberação Bug` em `03-Bugs`, [[Termo de Reporte Bug]] concentra o mapeamento técnico e reporte do defeito, e [[Termo de Validação Bug]] concentra o reteste e parecer de validação (`APROVADA` / `REPROVADA`).
- **Exportação & Apresentação:** [[Proposta de nova Feature]] permite copiar em Markdown, exportar em **`.md`** e **`.pdf`** e abrir em **Modo Apresentação** (slides).
- **Liberação de Feature:** [[Termo de Liberação Feature]] consolida o parecer formal de release com casos executados, ressalvas e [[Pontos de atenção]].
- **Markdown como fonte da verdade:** campos descritivos (`*_md`) preservam formatação original e renderizam **HTML sanitizado**.
- **Segurança:** proibido incluir senhas, tokens, `Authorization: Bearer`, cookies de sessão ou chaves de API em texto plano nos documentos gerados ou exportados.
- **Exportação JSON:** incluída no escopo `documentos` em [[Configurações]].
- **UI:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges semânticos (`#10B981`, `#8B5CF6`, `#14B8A6`, `#E11D48`).

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + o submódulo alvo + [[Listagem & Kanban de Bugs]] (quando envolver termos de bug) + [[00-QA-Helper-Visao-Geral]] antes de alterar migrations, DTOs, endpoints de exportação ou telas.