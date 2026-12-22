---
tipo: submodulo
sistema: QA Helper
modulo: Relatórios
submodulo: Relatório de Execução de Testes
aliases:
  - Relatório de Execução
  - Execução Consolidada
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - relatorios
  - execucao
---

# Relatório de Execução de Testes

## Visão do Submódulo
- **Módulo pai:** [[Visao - Relatorios]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulo irmão:** [[Relatório de Liberação de Versão]]
- **Integra com:** [[Ciclos de Testes]], [[Execução de Testes]], [[Checklists & Suites de Regressão]], [[Listagem & Kanban de Bugs]], [[Sistemas]], [[Versões]], [[Ambientes]]

## Objetivo
Consolidar os resultados de uma rodada ou ciclo de testes em um snapshot auditável (percentuais de aprovação, falha, bloqueio e pendência, bugs vinculados e observações em Markdown) para acompanhamento técnico e executivo.

## Campos & Modelo de Dados
| Campo           | Tipo        | Obrigatório | Regra / Observação                                                            |
| :-------------- | :---------- | :---------- | :---------------------------------------------------------------------------- |
| `id`            | UUID / Long | Sim         | Identificador único                                                           |
| `codigo`        | String      | Sim         | Ex.: `REL-EXEC-2026-001`                                                      |
| `sistema_id`    | FK          | Sim         | Vínculo com [[Sistemas]]                                                      |
| `versao_id`     | FK          | Sim         | Vínculo com [[Versões]]                                                       |
| `ambiente_id`   | FK          | Sim         | Vínculo com [[Ambientes]]                                                     |
| `ciclo_id`      | FK          | Não         | Opcional: [[Ciclos de Testes]] consolidado                                    |
| `metricas_json` | JSON        | Sim         | Snapshot de totais por status (`aprovado`, `falhou`, `bloqueado`, `pendente`) |
| `resumo_md`     | Markdown    | Sim         | Fonte da verdade em Markdown (renderizar HTML sanitizado)                     |
| `gerado_em`     | Timestamp   | Sim         | Data/hora de geração                                                          |

## Regras de Negócio & Validações
- **Congelamento de recorte:** armazenar `metricas_json` na geração para preservar o retrato histórico mesmo após reexecuções futuras.
- **Markdown & exportação:** preservar `resumo_md` e incluir o relatório no escopo `relatorios` da exportação JSON em [[Configurações]].
- **UI:** aplicar os tokens escuros (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges semânticos (`#10B981`, `#E11D48`, `#8B5CF6`, `#14B8A6`).

## Fluxos Principais
1. **Gerar relatório:** selecionar sistema, versão, ambiente e ciclo/suite → calcular métricas → revisar `resumo_md` → salvar.
2. **Consultar/compartilhar:** filtrar por versão ou data e visualizar HTML sanitizado.

## Critérios de Aceite
- [ ] Relatório exibe métricas consolidadas, bugs associados e recorte de sistema/versão/ambiente.
- [ ] `resumo_md` preserva formatação na edição e exibe prévia sanitizada.
- [ ] Registros entram na exportação JSON de `relatorios` em [[Configurações]].

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Relatorios]] + [[Execução de Testes]] + [[Ciclos de Testes]].