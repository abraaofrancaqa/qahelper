---
tipo: submodulo
sistema: QA Helper
modulo: Bugs
submodulo: Evidências & Logs vinculados
aliases:
  - Evidências de Bug
  - Logs Vinculados
  - Anexos de Bug
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - bugs
  - evidencias
---

# Evidências & Logs vinculados

## Visão do Submódulo
- **Módulo pai:** [[Visao - Bugs]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos irmãos:** [[Listagem & Kanban de Bugs]], [[Termo de Reporte Bug]], [[Termo de Reporte Bug|Termo de Report de Bug]]
- **Integra com:** [[Execução de Testes]], [[Ciclos de Testes]], [[Termo de Reporte Bug]], [[Termo de Validação Bug]], [[Configurações]]

## Objetivo
Centralizar capturas de tela, gravações, payloads de requisição/resposta, stack traces e logs associados a um bug, reteste ou execução, mantendo higiene de segurança e rastreabilidade.

## Campos & Modelo de Dados
| Campo                       | Tipo        | Obrigatório | Regra / Observação                                                       |
| :-------------------------- | :---------- | :---------- | :----------------------------------------------------------------------- |
| `id`                        | UUID / Long | Sim         | Identificador único                                                      |
| `bug_id`                    | FK          | Não         | Vínculo com o defeito em [[Termo de Reporte Bug]]                        |
| `execucao_id`               | FK          | Não         | Vínculo opcional com [[Execução de Testes]]                              |
| `validacao_bug_id`          | FK          | Não         | Vínculo opcional com [[Termo de Validação Bug]]                          |
| `tipo`                      | Enum        | Sim         | `SCREENSHOT`, `VIDEO`, `LOG`, `PAYLOAD_JSON`, `HAR_CURL`, `LINK_EXTERNO` |
| `titulo`                    | String      | Sim         | Ex.: `Erro 500 Pix Sandbox`, `Logcat falha login`                        |
| `referencia_url_ou_arquivo` | String      | Sim         | Caminho/URI do artefato ou link externo sanitizado                       |
| `resumo_md`                 | Markdown    | Não         | Trecho relevante ou observação (HTML sanitizado)                         |
| `enviado_em`                | Timestamp   | Sim         | Data/hora do vínculo                                                     |

## Regras de Negócio & Validações
- **Vínculo obrigatório:** cada evidência deve estar associada a pelo menos uma entidade (`bug_id`, `execucao_id` ou `validacao_bug_id`).
- **Sanitização de segredos:** proibir `Authorization: Bearer`, cookies de sessão, senhas ou chaves de API em logs/payloads anexados.
- **Portabilidade JSON:** a exportação em [[Configurações]] serializa metadados e referências do vínculo (e não binários pesados embutidos no JSON).
- **UI:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e prévia segura por tipo de evidência.

## Fluxos Principais
1. **Vincular evidência:** escolher bug/reteste/execução → informar tipo e título → anexar arquivo/link e resumo em Markdown → salvar.
2. **Inspecionar em reporte:** reutilizar as evidências vinculadas ao montar [[Termo de Reporte Bug]] ou [[Termo de Validação Bug]].

## Critérios de Aceite
- [ ] Evidências aparecem agrupadas no detalhe do bug, no reteste e na execução correspondente.
- [ ] Validação impede registro sem vínculo de origem ou com segredos evidentes em texto livre.
- [ ] `resumo_md` preserva Markdown e exibe prévia sanitizada.
- [ ] Metadados são incluídos na exportação JSON de `bugs`.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Bugs]] + [[Termo de Reporte Bug]] antes de alterar upload, storage ou DTOs de evidência.