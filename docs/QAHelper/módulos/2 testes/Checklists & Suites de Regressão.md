---
tipo: submodulo
sistema: QA Helper
modulo: Testes
submodulo: Checklists & Suites de Regressão
aliases:
  - Suites de Regressão
  - Smoke / Sanity / Regressão
  - Checklists
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - testes
  - regressao
---

# Checklists & Suites de Regressão (Smoke / Sanity / Regressão)

## Visão do Submódulo
- **Módulo pai:** [[Visao - Testes]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos irmãos:** [[Casos de Testes]], [[Módulos e Submódulos]], [[Execução de Testes]]
- **Integra com:** [[Versões]], [[Ambientes]], [[Relatório de Execução de Testes]], [[Relatório de Liberação de Versão]]

## Objetivo
Agrupar [[Casos de Testes]] em pacotes reutilizáveis de **Smoke**, **Sanity** e **Regressão** para disparar rodadas consistentes em [[Execução de Testes]] antes de releases e hotfixes.

## Campos & Modelo de Dados
| Campo | Tipo | Obrigatório | Regra / Observação |
| :--- | :--- | :--- | :--- |
| `id` | UUID / Long | Sim | Identificador único |
| `sistema_id` | FK | Sim | Vínculo com [[Sistemas]] |
| `nome` | String | Sim | Ex.: `Smoke Checkout`, `Regressão Completa Pix` |
| `categoria` | Enum | Sim | `SMOKE`, `SANITY`, `REGRESSAO`, `CHECKLIST` |
| `descricao_md` | Markdown | Não | Objetivo, critérios de entrada/saída e observações |
| `casos_teste_ids` | Lista / Join | Sim | Conjunto ordenado de [[Casos de Testes]] |
| `ativo` | Boolean | Sim | Controla exibição ao iniciar novas rodadas |

## Regras de Negócio & Validações
- **Composição dinâmica:** alterações em um caso de teste refletem na próxima execução da suite; casos inativos devem sinalizar aviso antes de iniciar rodada.
- **Disparo de execução:** iniciar uma suite gera registros em [[Execução de Testes]] associados à versão e ambiente escolhidos.
- **Markdown & exportação:** preservar `descricao_md` (HTML sanitizado) e incluir na exportação JSON de `testes` em [[Configurações]].

## Fluxos Principais
1. **Montar suite:** escolher sistema e categoria (`SMOKE`, `SANITY`, `REGRESSAO`) → selecionar e ordenar casos de teste → salvar.
2. **Executar em release:** disparar suite para uma versão/ambiente e acompanhar progresso em [[Execução de Testes]].

## Critérios de Aceite
- [ ] Suites distinguem claramente `SMOKE`, `SANITY`, `REGRESSAO` e `CHECKLIST`.
- [ ] É possível adicionar, remover e reordenar casos de teste na suite.
- [ ] Iniciar rodada cria as execuções vinculadas à versão e ambiente selecionados.
- [ ] `descricao_md` preserva Markdown e exibe prévia sanitizada.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Testes]] + [[Casos de Testes]] + [[Execução de Testes]].