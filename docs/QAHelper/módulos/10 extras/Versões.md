---
tipo: submodulo
sistema: QA Helper
modulo: Configurações e Cadastros
submodulo: Versões
aliases:
  - Versão
  - Cadastro de Versões
  - Releases
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - cadastros
  - versoes
---

# Versões (Cadastro de Versões)

## Visão do Submódulo
- **Módulo pai:** [[Visao - Extras]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Cadastros irmãos:** [[Sistemas]], [[Ambientes]], [[Dispositivos]], [[Membros do Time]],  [[Configurações]]
- **Consumo operacional:** [[Casos de Testes]], [[Execução de Testes]], [[Checklists & Suites de Regressão]], [[Listagem & Kanban de Bugs]], [[Termo de Liberação Feature]], [[Relatório de Liberação de Versão]]

## Objetivo
Cadastrar e controlar as versões/releases de cada sistema testado (ex.: `1.0.0`, `1.2.0-rc1`, `2.0.0`), garantindo rastreabilidade entre ciclos de execução, bugs abertos, relatórios de release e exportações em JSON.

## Campos & Modelo de Dados
| Campo                   | Tipo        | Obrigatório | Regra / Observação                                        |
| :---------------------- | :---------- | :---------- | :-------------------------------------------------------- |
| `id`                    | UUID / Long | Sim         | Identificador único                                       |
| `sistema_id`            | FK          | Sim         | Vínculo com [[Sistemas]]                                  |
| `codigo_versao`         | String      | Sim         | Ex.: `1.4.0`, `2.0.0-hmg.1` (preferir SemVer)             |
| `nome`                  | String      | Não         | Rótulo opcional (ex.: `Release Pix v2`)                   |
| `status`                | Enum        | Sim         | `PLANEJADA`, `EM_TESTE`, `LIBERADA`, `ARQUIVADA`          |
| `data_prevista_release` | Date        | Não         | Data alvo de entrega/homologação                          |
| `data_liberacao`        | Date        | Não         | Preenchida ao marcar como `LIBERADA`                      |
| `notas_md`              | Markdown    | Não         | Fonte da verdade em Markdown (renderizar HTML sanitizado) |
| `ativo`                 | Boolean     | Sim         | Controla exibição em novos cadastros e filtros padrão     |

## Regras de Negócio & Validações
- **Unicidade:** não permitir dois registros ativos com o mesmo `codigo_versao` dentro do mesmo `sistema_id`.
- **Transição de status:** exigir confirmação ao mover para `LIBERADA`, registrando `data_liberacao` e permitindo vincular [[Relatório de Liberação de Versão]] ou [[Termo de Liberação Feature]].
- **Integridade e exportação:** versões já referenciadas por [[Execução de Testes]] relatórios devem ser arquivadas/inativadas (`ativo = false`), nunca excluídas fisicamente, preservando o histórico e a exportação JSON em [[Configurações]].
- **UI & Markdown:** aplicar os tokens escuros (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges semânticos (`#10B981` para liberada/ativa, `#8B5CF6` para em teste, `#E11D48` para bloqueios/críticos).

## Fluxos Principais
1. **Criar versão:** selecionar sistema → informar `codigo_versao` e status inicial → adicionar previsão e notas em Markdown → salvar.
2. **Acompanhar ciclo:** filtrar por sistema, status ou período e abrir execuções/bugs vinculados à versão.
3. **Liberar / arquivar:** alterar status para `LIBERADA` (com data de liberação) ou `ARQUIVADA` mantendo consulta histórica.

## Critérios de Aceite
- [ ] Listagem exibe sistema, código da versão, status, data prevista/liberação e contadores rápidos de vínculo.
- [ ] Validação impede duplicidade de `codigo_versao` ativo no mesmo sistema.
- [ ] `notas_md` preserva Markdown na edição e renderiza HTML sanitizado na visualização.
- [ ] Versões arquivadas permanecem acessíveis em filtros históricos e na exportação JSON.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Extras]] + [[Sistemas]] antes de criar migration, DTO, endpoint ou tela de Versões.