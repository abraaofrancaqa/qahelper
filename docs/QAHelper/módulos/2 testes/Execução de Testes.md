---
tipo: submodulo
sistema: QA Helper
modulo: Testes
submodulo: Execução de Testes
aliases:
  - Execução
  - Rodada de Testes
  - Execute Testes
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - testes
  - execucao
---

# Execução de Testes

## Visão do Submódulo
- **Módulo pai:** [[Visao - Testes]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos irmãos:** [[Casos de Testes]], [[Módulos e Submódulos]], [[Checklists & Suites de Regressão]]
- **Integra com:** [[Termo de Reporte Bug|Termo de Report de Bug]], [[Evidências & Logs vinculados]], [[Ambientes]], [[Versões]], [[Dispositivos]], [[Membros do Time]], [[Relatório de Execução de Testes]], [[Integração via API]]

## Objetivo
Registrar e acompanhar execuções de casos de teste por versão, ambiente e dispositivo (ou importadas de automação), permitindo abrir defeitos diretamente em [[Termo de Reporte Bug]] quando houver falha.

## Campos & Modelo de Dados
| Campo            | Tipo        | Obrigatório | Regra / Observação                                               |
| :--------------- | :---------- | :---------- | :--------------------------------------------------------------- |
| `id`             | UUID / Long | Sim         | Identificador único                                              |
| `caso_teste_id`  | FK          | Sim         | Vínculo com [[Casos de Testes]]                                  |
| `sistema_id`     | FK          | Sim         | Vínculo com [[Sistemas]]                                         |
| `versao_id`      | FK          | Sim         | Vínculo com [[Versões]]                                          |
| `ambiente_id`    | FK          | Sim         | Vínculo com [[Ambientes]]                                        |
| `dispositivo_id` | FK          | Não         | Vínculo opcional com [[Dispositivos]] (mobile/web)               |
| `executor_id`    | FK          | Sim         | Responsável em [[Membros do Time]]                               |
| `status`         | Enum        | Sim         | `PENDENTE`, `APROVADO`, `FALHOU`, `BLOQUEADO`, `IGNORADO`        |
| `observacoes_md` | Markdown    | Não         | Evidências resumidas, logs ou contexto da rodada                 |
| `bug_id`         | FK          | Não         | Preenchido ao abrir/vincular defeito em [[Termo de Reporte Bug]] |
| `executado_em`   | Timestamp   | Sim         | Data/hora do resultado                                           |

## Regras de Negócio & Validações
- **Falha rastreável:** ao marcar `FALHOU` ou `BLOQUEADO`, exigir `observacoes_md` e oferecer atalho direto para criar/vincular bug em [[Termo de Reporte Bug]].
- **Histórico preservado:** reexecutar um caso cria novo registro de execução (ou ciclo) sem sobrescrever resultados anteriores da mesma versão/ambiente.
- **Markdown & segurança:** renderizar `observacoes_md` com HTML sanitizado e sem segredos em logs.
- **Exportação JSON:** incluída no escopo de `testes` em [[Configurações]].

## Fluxos Principais
1. **Iniciar rodada:** selecionar sistema, versão, ambiente, dispositivo (opcional) e casos/suite.
2. **Registrar resultado:** atualizar status por caso; se falhar, abrir modal/tela de [[Termo de Reporte Bug]] já pré-vinculada.
3. **Consolidar:** usar os resultados filtrados em [[Relatório de Execução de Testes]].

## Critérios de Aceite
- [ ] Listagem filtra por sistema, versão, ambiente, status e executor.
- [ ] Falhas e bloqueios permitem criar ou vincular bug mantendo referência cruzada.
- [ ] `observacoes_md` preserva Markdown e exibe prévia sanitizada.
- [ ] Execuções entram no escopo de exportação JSON em [[Configurações]].

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Testes]] + [[Casos de Testes]] + [[Termo de Reporte Bug]].