---
tipo: submodulo
sistema: QA Helper
modulo: Bugs
submodulo: Listagem & Kanban de Bugs
aliases:
  - Kanban de Bugs
  - Lista de Bugs
  - Triagem de Bugs
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - bugs
  - kanban
---

# Listagem & Kanban de Bugs

## Visão do Submódulo
- **Módulo pai:** [[Visao - Bugs]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos irmãos:** [[Termo de Reporte Bug]], [[Termo de Validação Bug]], [[Evidências & Logs vinculados]]
- **Integra com:** [[Execução de Testes]], [[Ciclos de Testes]], [[Sistemas]], [[Versões]], [[Ambientes]], [[Membros do Time]], [[Relatório de Execução de Testes]], [[Relatório de Liberação de Versão]]

## Objetivo
Visualizar e gerenciar o ciclo de vida operacional dos defeitos em formato **tabela (listagem)** ou **quadro (Kanban)**, com filtros rápidos por sistema, versão, ambiente, severidade, prioridade e responsável.

## Campos & Modelo de Dados (Leitura / Colunas & Cards)
| Campo / Coluna | Tipo | Obrigatório | Regra / Observação |
| :--- | :--- | :--- | :--- |
| `codigo` | String | Sim | Identificador do defeito (ex.: `BUG-0042`) |
| `titulo` | String | Sim | Resumo curto exibido no card/linha |
| `status` | Enum | Sim | `ABERTO`, `EM_ANALISE`, `EM_CORRECAO`, `AGUARDANDO_RETESTE`, `REABERTO`, `FECHADO` |
| `severidade` | Enum | Sim | `BAIXA`, `MEDIA`, `ALTA`, `CRITICA` |
| `prioridade` | Enum | Sim | `BAIXA`, `MEDIA`, `ALTA`, `CRITICA` |
| `sistema_id` | FK | Sim | Vínculo com [[Sistemas]] |
| `versao_id` | FK | Sim | Vínculo com [[Versões]] |
| `ambiente_id` | FK | Sim | Vínculo com [[Ambientes]] |
| `responsavel_id` | FK | Não | Vínculo com [[Membros do Time]] |
| `atualizado_em` | Timestamp | Sim | Última movimentação |

## Regras de Negócio & Validações
- **Transições de estado:** mover um bug para `AGUARDANDO_RETESTE` deve facilitar o fluxo em [[Termo de Validação Bug]]; reabertura deve registrar justificativa e manter histórico.
- **Filtro de contexto:** alternar entre visão Tabela e Kanban deve preservar os filtros ativos de sistema, versão, ambiente e busca.
- **Exportação JSON:** incluída no escopo de `bugs` em [[Configurações]].
- **UI:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges semânticos (`#E11D48` crítica/reaberto, `#8B5CF6` em análise/correção, `#14B8A6` aguardando reteste, `#10B981` fechado).

## Fluxos Principais
1. **Triar no Kanban:** arrastar ou alterar status do card entre colunas → persistir atualização e exibir alerta se houver bloqueio.
2. **Abrir detalhe/reteste:** clicar no card/linha para editar em [[Termo de Reporte Bug]] ou iniciar [[Termo de Validação Bug]].
3. **Filtrar para release:** isolar bugs `CRITICA` e `ALTA` não fechados para [[Relatório de Liberação de Versão]].

## Critérios de Aceite
- [ ] Alternância entre Listagem e Kanban mantém filtros de sistema, versão, ambiente, severidade e texto.
- [ ] Cards e linhas exibem código, título, severidade, prioridade, ambiente e responsável.
- [ ] Mudança de status é persistida com feedback visual coerente com o design system.
- [ ] Registros permanecem íntegros na exportação JSON em [[Configurações]].

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Bugs]] + [[Termo de Reporte Bug]] antes de alterar endpoints de listagem, transição de status ou componentes de quadro.