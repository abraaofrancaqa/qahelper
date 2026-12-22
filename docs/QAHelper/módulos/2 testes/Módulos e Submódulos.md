---
tipo: submodulo
sistema: QA Helper
modulo: Testes
submodulo: Módulos e Submódulos
aliases:
  - Estrutura e Siglas
  - Árvore de Módulos
  - Módulos e Submódulos
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - testes
  - estrutura
---

# Módulos e Submódulos (Estrutura e Siglas)

## Visão do Submódulo
- **Módulo pai:** [[Visao - Testes]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos irmãos:** [[Casos de Testes]], [[Ciclos de Testes]], [[Execução de Testes]], [[Checklists & Suites de Regressão]]
- **Integra com:** [[Sistemas]], [[Versões]], [[APIs do Sistema]], [[Listagem & Kanban de Bugs]], [[Relatório de Execução de Testes]], [[Configurações]]

## Objetivo
Organizar a árvore hierárquica de **módulos** e **submódulos** de cada sistema sob teste e manter **siglas configuráveis** (`<MOD>` e `<SBM>`) para a geração automática, única e transacional de identificadores **`CT-<MOD>-<SBM>-NNN`** (ex.: `CT-USR-LGN-001`).

## Campos & Modelo de Dados
| Campo          | Tipo        | Obrigatório | Regra / Observação                                                                                                   |
| :------------- | :---------- | :---------- | :------------------------------------------------------------------------------------------------------------------- |
| `id`           | UUID / Long | Sim         | Identificador único                                                                                                  |
| `sistema_id`   | FK          | Sim         | Vínculo com [[Sistemas]]                                                                                             |
| `pai_id`       | FK          | Não         | Nulo para módulo raiz (`<MOD>`); aponta para o módulo pai quando submódulo (`<SBM>`)                                 |
| `nome`         | String      | Sim         | Ex.: `Usuario` (módulo), `Login` (submódulo)                                                                         |
| `sigla`        | String      | Sim         | Prefixo curto em maiúsculas: `<MOD>` (ex.: `USR`) ou `<SBM>` (ex.: `LGN`)                                            |
| `sequencia_ct` | Long        | Sim         | Contador transacional mantido no escopo `(sistema_id, modulo_id, submodulo_id)` para gerar `NNN` (`001`, `002`, ...) |
| `descricao_md` | Markdown    | Não         | Fonte da verdade em Markdown (renderizar HTML sanitizado)                                                            |
| `ativo`        | Boolean     | Sim         | Controla exibição em novos casos e filtros padrão                                                                    |

## Regras de Negócio & Validações
- **Composição de código (`CT-<MOD>-<SBM>-NNN`):**
  - `CT-`: prefixo fixo de [[Casos de Testes]].
  - `<MOD>`: `sigla` do módulo raiz (`pai_id = null`).
  - `<SBM>`: `sigla` do submódulo (`pai_id != null`).
  - `NNN`: valor de `sequencia_ct` com zero-padding (`001`, `002`, ..., expandindo sem truncar acima de `999`).
- **Geração transacional por escopo:** o incremento de `sequencia_ct` deve ocorrer de forma atômica/transacional pela chave **`(sistema_id, modulo_id, submodulo_id)`**, evitando que submódulos irmãos (ex.: `Usuario > Login` e `Usuario > Perfil`) disputem a mesma numeração ou produzam duplicidades em cadastros simultâneos.
- **Unicidade de siglas:**
  - Não permitir dois **módulos raiz** ativos com a mesma `sigla` dentro do mesmo `sistema_id`.
  - Não permitir dois **submódulos** ativos com a mesma `sigla` dentro do mesmo módulo pai (`pai_id`).
- **Imutabilidade em cascata:** alterar o `nome` ou a `sigla` de um nó não reescreve o `codigo` (`CT-...`) de casos de teste já criados em [[Casos de Testes]], preservando a rastreabilidade em [[Ciclos de Testes]], [[Execução de Testes]], bugs e relatórios.
- **Integridade e exportação:** nós com casos de teste ou APIs vinculadas ([[APIs do Sistema]]) devem ser inativados (`ativo = false`), nunca excluídos fisicamente, permanecendo acessíveis em filtros históricos e na exportação JSON de `testes` em [[Configurações]].
- **UI & Markdown:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges de status (`#10B981` ativo / `#E11D48` inativo).

## Fluxos Principais
1. **Criar módulo raiz (`<MOD>`):** selecionar sistema → informar nome e sigla (ex.: `Usuario` / `USR`) sem `pai_id` → salvar.
2. **Criar submódulo (`<SBM>`):** selecionar módulo pai → informar nome e sigla (ex.: `Login` / `LGN`) → inicializar `sequencia_ct = 0` → salvar.
3. **Consultar árvore:** expandir/colapsar hierarquia exibindo siglas