---
tipo: submodulo
sistema: QA Helper
modulo: Configurações e Cadastros
submodulo: Membros do Time
aliases:
  - Membro do Time
  - Time
  - Equipe
  - Cadastro de Membros do Time
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - cadastros
  - time
---

# Membros do Time (Cadastro de Membros do Time)

## Visão do Submódulo
- **Módulo pai:** [[Visao - Extras]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Cadastros irmãos:** [[Sistemas]], [[Ambientes]], [[Versões]], [[Dispositivos]], , [[Configurações]]
- **Consumo operacional:** [[Minhas Atividades]], [[Registros de Daily]], [[Execução de Testes]], [[Listagem & Kanban de Bugs]], [[Termo de Reporte Bug]], [[Termo de Validação Bug]], [[Termo de Liberação Feature]], [[Relatório de Liberação de Versão]]

## Objetivo
Cadastrar e organizar os integrantes envolvidos nas atividades de qualidade e entrega (QAs, devs, tech leads, POs/PMs e stakeholders), garantindo autoria, responsabilidade por execuções/bugs, atribuição de atividades e rastreabilidade em documentos e exportações em JSON.

## Campos & Modelo de Dados
| Campo            | Tipo        | Obrigatório | Regra / Observação                                                |
| :--------------- | :---------- | :---------- | :---------------------------------------------------------------- |
| `id`             | UUID / Long | Sim         | Identificador único                                               |
| `nome`           | String      | Sim         | Nome completo ou de exibição                                      |
| `email`          | String      | Não         | E-mail corporativo (validado quando informado)                    |
| `papel`          | Enum        | Sim         | `QA`, `QA_AUTOMATION`, `DEV`, `TECH_LEAD`, `PO_PM`, `STAKEHOLDER` |
| `frente_atuacao` | String      | Não         | Ex.: `Web`, `Mobile`, `API`, `Pagamentos`                         |
| `observacoes_md` | Markdown    | Não         | Fonte da verdade em Markdown (renderizar HTML sanitizado)         |
| `ativo`          | Boolean     | Sim         | Controla exibição em atribuições, filtros e novos cadastros       |

## Regras de Negócio & Validações
- **Unicidade:** evitar duplicidade de `email` ativo (quando preenchido) ou de `nome` + `papel` idênticos ativos.
- **Integridade e exportação:** membros já vinculados a [[Execução de Testes]],  [[Registros de Daily]] ou relatórios devem ser inativados (`ativo = false`), nunca excluídos fisicamente, preservando o histórico de autoria e a exportação JSON em [[Configurações]].
- **Privacidade:** não armazenar senhas, tokens pessoais ou dados sensíveis no cadastro do membro.
- **UI & Markdown:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges de status (`#10B981` ativo / `#E11D48` inativo ou bloqueado).

## Fluxos Principais
1. **Cadastrar membro:** informar nome, papel, frente de atuação (opcional) e observações em Markdown → salvar.
2. **Filtrar/editar:** buscar por nome, papel ou status e atualizar vínculos de atuação.
3. **Inativar:** alterar `ativo` para `false` exibindo aviso quando houver execuções, bugs ou atividades atribuídas.

## Critérios de Aceite
- [ ] Listagem exibe nome, papel, frente de atuação e status de ativação.
- [ ] Validação impede duplicidade de e-mail ativo e formata `observacoes_md` com HTML sanitizado.
- [ ] Membros inativos continuam visíveis em filtros históricos e na exportação JSON.
- [ ] Selects de responsável em execuções, bugs e atividades priorizam membros ativos.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Extras]] antes de gerar migration, DTO, endpoint ou tela de Membros do Time.