---
tipo: submodulo
sistema: QA Helper
modulo: Testes
submodulo: Casos de Testes
aliases:
  - Caso de Teste
  - CT
  - Especificação de Testes
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - testes
  - casos-de-teste
---

# Casos de Testes

## Visão do Submódulo
- **Módulo pai:** [[Visao - Testes]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos irmãos:** [[Módulos e Submódulos]], [[Ciclos de Testes]], [[Execução de Testes]], [[Checklists & Suites de Regressão]]
- **Integra com:** [[Termo de Validação Bug|Termo de Validação de Bug]], [[Usuários e Credenciais por Ambiente]], [[Coleção de Payloads & Cenários Sandbox]], [[Versões]]

## Objetivo
Cadastrar, versionar e manter especificações de testes manuais e automatizados (pré-condições, passos, dados/payloads de apoio e resultado esperado), com geração automática de código único **`CT-<MOD>-<SBM>-NNN`** e acesso também pelo atalho global **+ Cadastrar Caso de Teste**.

## Padrão de Identificação (`codigo`)
- **Formato:** `CT-<MOD>-<SBM>-NNN`
  - `CT-`: prefixo fixo de Caso de Teste.
  - `<MOD>-`: sigla do módulo (ex.: `USR` para `Usuario`).
  - `<SBM>-`: sigla do submódulo (ex.: `LGN` para `Login`).
  - `NNN`: contador incremental zero-padded (ex.: `001`, `002`, `010`, expandindo sem truncar se passar de `999`).
- **Exemplo:** `CT-USR-LGN-001`

## Campos & Modelo de Dados
| Campo                   | Tipo        | Obrigatório | Regra / Observação                                                            |
| :---------------------- | :---------- | :---------- | :---------------------------------------------------------------------------- |
| `id`                    | UUID / Long | Sim         | Identificador único interno                                                   |
| `codigo`                | String      | Sim         | Gerado automaticamente no formato `CT-<MOD>-<SBM>-NNN`                        |
| `sistema_id`            | FK          | Sim         | Vínculo com [[Sistemas]]                                                      |
| `modulo_id`             | FK          | Sim         | Módulo raiz em [[Módulos e Submódulos]] (fornece `<MOD>`)                     |
| `submodulo_id`          | FK          | Sim         | Submódulo em [[Módulos e Submódulos]] (fornece `<SBM>`)                       |
| `titulo`                | String      | Sim         | Resumo claro do cenário                                                       |
| `tipo`                  | Enum        | Sim         | `FUNCIONAL`, `API`, `MOBILE`, `REGRESSAO`, `SEGURANCA`, `AUTOMATIZADO`, `WEB` |
| `tipo_execucao`         | Enum        | Sim         | `MANUAL`,`AUTOMACAO`,`MANUAL - AUTOMACAO`                                     |
| `prioridade`            | Enum        | Sim         | `BAIXA`, `MEDIA`, `ALTA`, `CRITICA`                                           |
| `pre_condicoes_md`      | Markdown    | Não         | Estado inicial, perfis ou massa necessária                                    |
| `passos_md`             | Markdown    | Sim         | Passo a passo numerado em Markdown                                            |
| `resultado_esperado_md` | Markdown    | Sim         | Critério objetivo de aprovação                                                |
| `payload_ref_id`        | FK          | Não         | Vínculo opcional com [[Coleção de Payloads & Cenários Sandbox]]               |
| `ativo`                 | Boolean     | Sim         | Controla disponibilidade em novas suites e execuções                          |

## Regras de Negócio & Validações
- **Geração atômica e unicidade:** o incremento de `NNN` deve ser transacional por escopo de `(sistema_id, modulo_id, submodulo_id)` para evitar colisões em cadastros simultâneos; `codigo` deve ter constraint `UNIQUE`.
- **Imutabilidade de código:** após criado, `codigo` não pode ser editado manualmente (mesmo que o título do módulo/submódulo mude depois), preservando rastreabilidade em execuções, ciclos, bugs e relatórios.
- **Markdown:** preservar `pre_condicoes_md`, `passos_md` e `resultado_esperado_md` como fonte da verdade e renderizar HTML sanitizado.
- **Massa segura:** referenciar [[Usuários e Credenciais por Ambiente]] e [[Coleção de Payloads & Cenários Sandbox]] em vez de colar senhas ou tokens.
- **Exportação JSON:** incluída no escopo de `testes` em [[Configurações]].

## Fluxos Principais
1. **Cadastrar caso:** abrir pelo menu ou botão global → selecionar sistema, módulo (`<MOD>`) e submódulo (`<SBM>`) → preencher passos e resultado em Markdown → salvar com `CT-<MOD>-<SBM>-NNN`.
2. **Duplicar / refinar:** clonar cenário existente gera um **novo** `NNN` no mesmo escopo (ou no novo módulo/submódulo escolhido), sem sobrescrever histórico anterior.
3. **Inativar:** alterar `ativo` para `false` mantendo histórico em [[Execução de Testes]].

## Critérios de Aceite
- [ ] Atalho global **+ Cadastrar Caso de Teste** abre o cadastro em qualquer rota da SPA.
- [ ] Código `CT-<MOD>-<SBM>-NNN` é gerado automaticamente (ex.: `CT-USR-LGN-001`) e incrementa a cada novo caso no mesmo módulo/submódulo.
- [ ] Cadastros concorrentes não geram `codigo` duplicado.
- [ ] Campos Markdown preservam formatação na edição e exibem prévia sanitizada.
- [ ] Busca e filtros por código, módulo, submódulo, tipo e prioridade funcionam na listagem.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Testes]] + [[Módulos e Submódulos]] antes de gerar migration, sequência transacional, DTO, endpoint ou tela.