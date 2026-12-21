---
tipo: submodulo
sistema: QA Helper
modulo: Atividades
submodulo: Minhas Atividades
aliases:
  - Atividade
  - Minhas Atividades
  - Tarefas de QA
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - atividades
---

# Minhas Atividades

## Visão do Submódulo
- **Módulo pai:** [[Visao - Atividades]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulo irmão:** [[Pontos de atenção]]
- **Integra com:** [[Registros de Daily]], [[Membros do Time]], [[Sistemas]], [[Versões]], [[Execução de Testes]], [[Listagem & Kanban de Bugs]]

## Objetivo
Gerenciar a lista de atividades do analista de QA (planejamento, execução, automação, retestes e documentação), servindo também como **fonte direta para o botão `Atividades`** em [[Registros de Daily]] ao listar as últimas entregas finalizadas.

## Campos & Modelo de Dados
| Campo | Tipo | Obrigatório | Regra / Observação |
| :--- | :--- | :--- | :--- |
| `id` | UUID / Long | Sim | Identificador único |
| `titulo` | String | Sim | Resumo curto e objetivo da tarefa |
| `membro_id` | FK | Sim | Responsável em [[Membros do Time]] |
| `sistema_id` | FK | Não | Vínculo opcional com [[Sistemas]] |
| `versao_id` | FK | Não | Vínculo opcional com [[Versões]] |
| `status` | Enum | Sim | `A_FAZER`, `EM_ANDAMENTO`, `BLOQUEADA`, `FINALIZADA` |
| `prioridade` | Enum | Sim | `BAIXA`, `MEDIA`, `ALTA`, `CRITICA` |
| `descricao_md` | Markdown | Não | Detalhes, links de evidência ou checklist (HTML sanitizado) |
| `data_conclusao` | Timestamp | Não | Preenchida automaticamente ao mover para `FINALIZADA` |
| `atualizado_em` | Timestamp | Sim | Última alteração |

## Regras de Negócio & Validações
- **Integração com Daily:** atividades com `status = FINALIZADA` e `data_conclusao` mais recente são priorizadas na lista do botão **`Atividades`** dentro de [[Registros de Daily]].
- **Escalação rápida:** uma atividade `BLOQUEADA` ou `CRITICA` pode ser destacada ou vinculada em [[Pontos de atenção]].
- **Markdown:** preservar `descricao_md` como fonte da verdade e renderizar HTML sanitizado na visualização.
- **Exportação JSON:** incluída no escopo de `atividades` em [[Configurações]].
- **UI:** seguir os tokens escuros (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges semânticos (`#10B981` finalizada, `#8B5CF6` em andamento, `#E11D48` bloqueada/crítica).

## Fluxos Principais
1. **Criar atividade:** informar título, prioridade, sistema/versão (opcional) e detalhes em Markdown → salvar.
2. **Atualizar status:** alternar entre `A_FAZER`, `EM_ANDAMENTO`, `BLOQUEADA` e `FINALIZADA` (registrando `data_conclusao`).
3. **Consumir na Daily:** abrir [[Registros de Daily]], clicar em **`Atividades`** e selecionar as últimas concluídas para inserir no registro.

## Critérios de Aceite
- [ ] Listagem permite filtrar por status, prioridade, sistema, versão e responsável.
- [ ] Ao marcar como `FINALIZADA`, o sistema preenche `data_conclusao` automaticamente.
- [ ] O endpoint/listagem atende ao seletor do botão `Atividades` em [[Registros de Daily]] ordenado por `data_conclusao` decrescente.
- [ ] `descricao_md` mantém formatação na edição e exibe prévia HTML sanitizada.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Atividades]] + [[Registros de Daily]] antes de gerar migration, DTO, endpoint ou tela.