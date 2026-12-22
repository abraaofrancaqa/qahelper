---
tipo: submodulo
sistema: QA Helper
modulo: Relatórios
submodulo: Relatório de Liberação de Versão
aliases:
  - Relatório de Release
  - Parecer de Versão
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - relatorios
  - release
---

# Relatório de Liberação de Versão

## Visão do Submódulo
- **Módulo pai:** [[Visao - Relatorios]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulo irmão:** [[Relatório de Execução de Testes]]
- **Integra com:** [[Versões]], [[Ambientes]], [[Relatório de Execução de Testes]], [[Listagem & Kanban de Bugs]], [[Pontos de atenção]], [[Termo de Liberação Feature

## Objetivo
Emitir o consolidado final de qualidade de uma versão/release, reunindo cobertura de testes, bugs críticos/altos abertos, ressalvas de [[Pontos de atenção]] e recomendação de publicação.

## Campos & Modelo de Dados
| Campo            | Tipo        | Obrigatório | Regra / Observação                                                   |
| :--------------- | :---------- | :---------- | :------------------------------------------------------------------- |
| `id`             | UUID / Long | Sim         | Identificador único                                                  |
| `sistema_id`     | FK          | Sim         | Vínculo com [[Sistemas]]                                             |
| `versao_id`      | FK          | Sim         | Vínculo com [[Versões]]                                              |
| `recomendacao`   | Enum        | Sim         | `APROVADA`, `APROVADA_COM_RESSALVAS`, `BLOQUEADA`                    |
| `parecer_md`     | Markdown    | Sim         | Riscos residuais, critérios atendidos e pendências (HTML sanitizado) |
| `responsavel_id` | FK          | Sim         | Vínculo com [[Membros do Time]]                                      |
| `emitido_em`     | Timestamp   | Sim         | Data/hora da emissão                                                 |

## Regras de Negócio & Validações
- **Justificativa obrigatória:** `APROVADA_COM_RESSALVAS` ou `BLOQUEADA` exige detalhamento em `parecer_md` e referência a bugs/riscos abertos.
- **Alinhamento documental:** pode referenciar um ou mais [[Termo de Liberação Feature]] da versão.
- **Exportação JSON:** incluída no escopo `relatorios` em [[Configurações]].
- **Recorte padrão ("Últimas 3 Versões"):** ordenar por `data_release` / `id` decrescente e exibir por padrão exatamente as **últimas 3 versões** do sistema selecionado, com seletor opcional para ampliar o histórico.
- **Filtro obrigatório por tipo (`WEB`, `API`, `MOBILE`):** considerar na agregação apenas bugs com `tipo_bug` em `WEB`, `API` ou `MOBILE`; exibir contador/alerta separado se houver registros sem classificação em [[Termo de Reporte Bug]].
- **Quebra por versão:** tabela e gráfico comparando `Total`, `WEB`, `API`, `MOBILE`, `Abertos/Reabertos` e `Validados/Fechados` para cada uma das 3 versões.

## Fluxos Principais
1. **Consolidar release:** selecionar sistema e versão → revisar execuções, bugs críticos e [[Pontos de atenção]] → definir recomendação → salvar.
2. **Revisar histórico:** consultar pareceres anteriores por sistema ou status.

## Critérios de Aceite
- [ ] Relatório vincula sistema, versão, responsável e recomendação.
- [ ] `parecer_md` preserva Markdown e renderiza HTML sanitizado.
- [ ] Registros entram na exportação JSON de `relatorios` em [[Configurações]].
- [ ] Exibe por padrão as **últimas 3 versões** do sistema com contagem total e quebra por **`WEB`**, **`API`** e **`MOBILE`**.
- [ ] Aplica o filtro `tipo_bug` (`WEB`, `API`, `MOBILE`) na agregação e sinaliza bugs sem classificação quando existirem.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Relatorios]] + [[Versões]] + [[Listagem & Kanban de Bugs]].