---
tipo: submodulo
sistema: QA Helper
modulo: Atividades
submodulo: Pontos de atenção
aliases:
  - Ponto de atenção
  - Pontos de Atenção
  - Riscos e Bloqueios
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - atividades
  - riscos
---

# Pontos de atenção

## Visão do Submódulo
- **Módulo pai:** [[Visao - Atividades]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulo irmão:** [[Minhas Atividades]]
- **Integra com:** [[Registros de Daily]], [[Sistemas]], [[Versões]], [[Ambientes]], [[Execução de Testes]], [[Listagem & Kanban de Bugs]], [[Termo de Liberação Feature]]

## Objetivo
Centralizar **atividades prioritárias para executar**, riscos, bloqueios de ambiente e débitos de qualidade que exigem ação rápida — servindo também como **fonte direta para o botão `Pontos de atenção`** em [[Registros de Daily]].

## Campos & Modelo de Dados
| Campo | Tipo | Obrigatório | Regra / Observação |
| :--- | :--- | :--- | :--- |
| `id` | UUID / Long | Sim | Identificador único |
| `titulo` | String | Sim | Resumo direto do risco, bloqueio ou prioridade |
| `sistema_id` | FK | Não | Vínculo opcional com [[Sistemas]] |
| `versao_id` | FK | Não | Vínculo opcional com [[Versões]] |
| `ambiente_id` | FK | Não | Vínculo opcional com [[Ambientes]] |
| `responsavel_id` | FK | Não | Vínculo com [[Membros do Time]] |
| `severidade` | Enum | Sim | `ATENCAO`, `ALTA`, `CRITICA` |
| `status` | Enum | Sim | `ABERTO`, `EM_TRATAMENTO`, `RESOLVIDO`, `DESCARTADO` |
| `origem_atividade_id` | FK | Não | Vínculo opcional com [[Minhas Atividades]] |
| `detalhes_md` | Markdown | Sim | Contexto, impacto e ação esperada (HTML sanitizado) |
| `atualizado_em` | Timestamp | Sim | Última alteração |

## Regras de Negócio & Validações
- **Integração com Daily:** itens com `status` `ABERTO` ou `EM_TRATAMENTO` aparecem no seletor do botão **`Pontos de atenção`** em [[Registros de Daily]], ordenados por severidade (`CRITICA` → `ALTA` → `ATENCAO`).
- **Rastreabilidade de release:** pontos abertos de severidade `CRITICA` ou `ALTA` podem ser referenciados como ressalva em [[Termo de Liberação Feature]].
- **Markdown:** preservar `detalhes_md` como fonte da verdade e renderizar HTML sanitizado.
- **Exportação JSON:** incluída no escopo de `atividades` em [[Configurações]].
- **UI:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e destaque visual para severidade (`#E11D48` crítica, `#8B5CF6` alta, `#14B8A6` atenção, `#10B981` resolvido).

## Fluxos Principais
1. **Registrar ponto:** informar título, severidade, contexto (sistema/versão/ambiente) e `detalhes_md` → salvar como `ABERTO`.
2. **Acompanhar resolução:** mover para `EM_TRATAMENTO` e, ao concluir, para `RESOLVIDO`.
3. **Consumir na Daily:** abrir [[Registros de Daily]], clicar em **`Pontos de atenção`** e inserir as prioridades na reunião.

## Critérios de Aceite
- [ ] Listagem ordena prioridades abertas por severidade e permite filtrar por status, sistema e versão.
- [ ] O endpoint/listagem atende ao seletor do botão `Pontos de atenção` em [[Registros de Daily]].
- [ ] `detalhes_md` preserva Markdown na edição e exibe prévia HTML sanitizada.
- [ ] Itens resolvidos continuam disponíveis para histórico e na exportação JSON.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Atividades]] + [[Registros de Daily]] antes de gerar migration, DTO, endpoint ou tela.