---
tipo: modulo-overview
sistema: QA Helper
modulo: Bugs
aliases:
  - Bugs
  - 03-Bugs
  - Visão Bugs
status: em-desenvolvimento
tags:
  - qa-helper
  - modulo
  - bugs
---

# Visão Geral — Bugs

## Objetivo do Módulo
Centralizar o acompanhamento operacional dos defeitos — visualização em listagem/Kanban e gestão de evidências/logs — delegando a criação/reporte e o reteste/validação aos geradores de modelo fixo com botão **`Copiar`**: **[[Termo de Reporte Bug]]** e **[[Termo de Validação Bug]]** (em `06-Documentos`).

## Interconexões (Grafo)
- **Módulo pai:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos ativos:** [[Listagem & Kanban de Bugs]], [[Evidências & Logs vinculados]]
- **Fluxos incorporados em Documentos (modelos fixos):** [[Termo de Reporte Bug]], [[Termo de Validação Bug]]
- **Integra com:** [[Visao - Testes]], [[Casos de Testes]], [[Ciclos de Testes]], [[Execução de Testes]], [[APIs do Sistema]], [[Visao - Documentos]], [[Visao - Relatorios]], [[Visao - Extras]], [[Configurações]]

## Regras Gerais
- **Unificação de cadastro e validação:** o reporte de novos defeitos e o parecer de reteste (`APROVADA` / `REPROVADA`) são feitos diretamente em [[Termo de Reporte Bug]] e [[Termo de Validação Bug]], sem duplicar telas ou formulários operacionais separados.
- **Campos descritivos:** usam **Markdown** como fonte da verdade (`conteudo_md` / `resumo_md` / `observacoes_md`), com renderização em **HTML sanitizado**.
- **Vínculo de evidências:** [[Evidências & Logs vinculados]] aceita associação com o registro de bug no Kanban, execução de teste ou com os termos gerados (`termo_reporte_id` / `termo_validacao_id`).
- **Segurança:** proibido salvar ou exibir senhas, tokens, `Authorization: Bearer`, cookies de sessão ou chaves de API em texto plano nos logs, evidências, termos ou exportações JSON.
- **Exportação:** metadados e registros do módulo entram no escopo `bugs` da exportação JSON em [[Configurações]] (sem embutir binários pesados).
- **UI:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges semânticos (`#E11D48` crítica/reprovada, `#8B5CF6` em análise/correção, `#14B8A6` aguardando reteste, `#10B981` fechada/aprovada).

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Listagem & Kanban de Bugs]] + [[Termo de Reporte Bug]] + [[Termo de Validação Bug]] antes de alterar migrations, DTOs, endpoints ou telas de defeitos.