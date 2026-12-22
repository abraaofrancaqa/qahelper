---
tipo: submodulo
sistema: QA Helper
modulo: Testes
submodulo: Ciclos de Testes
aliases:
  - Ciclo de Teste
  - Ciclos de Execução
  - Test Runs
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - testes
  - ciclos
  - automacao
---

# Ciclos de Testes

## Visão do Submódulo
- **Módulo pai:** [[Visao - Testes]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos irmãos:** [[Casos de Testes]], [[Módulos e Submódulos]], [[Execução de Testes]], [[Checklists & Suites de Regressão]]
- **Integra com:** [[Sistemas]], [[Versões]], [[Ambientes]], [[Dispositivos]], [[Integração via API]], [[Termo de Reporte Bug]], [[Relatório de Execução de Testes]]

## Objetivo
Agrupar rodadas de validação (manuais, automatizadas ou híbridas) por versão e ambiente, permitindo **disparar uma automação para criar e iniciar um novo ciclo de testes** e consolidar resultados em [[Execução de Testes]].

## Campos & Modelo de Dados
| Campo             | Tipo        | Obrigatório | Regra / Observação                                                  |
| :---------------- | :---------- | :---------- | :------------------------------------------------------------------ |
| `id`              | UUID / Long | Sim         | Identificador único                                                 |
| `codigo`          | String      | Sim         | Ex.: `CIC-2026-001`                                                 |
| `nome`            | String      | Sim         | Ex.: `Regressão HMG v1.4.0`                                         |
| `sistema_id`      | FK          | Sim         | Vínculo com [[Sistemas]]                                            |
| `versao_id`       | FK          | Sim         | Vínculo com [[Versões]]                                             |
| `ambiente_id`     | FK          | Sim         | Vínculo com [[Ambientes]]                                           |
| `suite_id`        | FK          | Não         | Opcional: base em [[Checklists & Suites de Regressão]]              |
| `origem`          | Enum        | Sim         | `MANUAL`, `AUTOMACAO`, `HIBRIDO`                                    |
| `status`          | Enum        | Sim         | `RASCUNHO`, `AGENDADO`, `EM_EXECUCAO`, `CONCLUIDO`, `FALHA_DISPARO` |
| `external_run_id` | String      | Não         | ID do job/pipeline externo para idempotência e callback             |
| `resumo_md`       | Markdown    | Não         | Fonte da verdade em Markdown (HTML sanitizado)                      |
| `iniciado_em`     | Timestamp   | Não         | Início da rodada                                                    |
| `finalizado_em`   | Timestamp   | Não         | Término ou última consolidação                                      |

## Fluxo: Criar Ciclo via Automação
1. Selecionar `sistema`, `versao`, `ambiente`, `suite` (opcional) e o conector/pipeline configurado em [[Integração via API]].
2. Acionar **Executar Automação** para criar o ciclo (`AGENDADO` / `EM_EXECUCAO`) e preparar os registros vinculados em [[Execução de Testes]].
3. Disparar o webhook/job externo sem expor tokens ou credenciais no frontend nem em `resumo_md`.
4. Receber o callback de resultados (por `ciclo_id` ou `external_run_id`), atualizando status por caso e permitindo abrir defeitos em [[Termo de Reporte Bug]].

## Regras de Negócio & Validações
- **Idempotência:** impedir duplicação de ciclo ativo para o mesmo `external_run_id` em reenvios de CI.
- **Falha no disparo:** se o webhook/runner falhar, registrar `FALHA_DISPARO` com motivo sanitizado e permitir reprocessamento.
- **Integridade:** ciclos com execuções ou bugs não devem ser excluídos fisicamente; manter na exportação JSON de `testes` em [[Configurações]].
- **UI & Markdown:** aplicar os tokens escuros (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges semânticos (`#10B981` concluído, `#8B5CF6` em execução, `#E11D48` falha de disparo).

## Critérios de Aceite
- [ ] É possível criar ciclo manual ou disparar automação para criar um novo ciclo vinculado a sistema, versão e ambiente.
- [ ] Cada execução gerada referencia `ciclo_id` e aparece em [[Execução de Testes]].
- [ ] Reenvio com o mesmo `external_run_id` não duplica o ciclo.
- [ ] `resumo_md` preserva Markdown na edição e exibe HTML sanitizado.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Testes]] + [[Execução de Testes]] + [[Integração via API]] antes de gerar migration, DTO, webhook/callback ou tela.