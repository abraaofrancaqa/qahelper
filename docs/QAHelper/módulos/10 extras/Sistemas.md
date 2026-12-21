---
tipo: submodulo
sistema: QA Helper
modulo: Configurações e Cadastros
submodulo: Sistemas
aliases:
  - Sistema
  - Cadastro de Sistemas
  - Projetos
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - cadastros
  - sistemas
---

# Sistemas (Cadastro de Sistemas)

## Visão do Submódulo
- **Módulo pai:** [[Visao - Extras]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Cadastros irmãos:** [[Ambientes]], [[Versões]], [[Dispositivos]], [[Membros do Time]], [[Configurações]]
- **Consumo operacional:** [[Módulos e Submódulos]], [[Casos de Testes]], [[Execução de Testes]], [[Listagem & Kanban de Bugs]], [[Usuários e Credenciais por Ambiente]]

## Objetivo
Cadastrar e centralizar as aplicações ou produtos sob gestão de QA (web, mobile, APIs, serviços backend ou fluxos integrados), servindo como raiz para siglas de `CT-...`, ambientes, versões, ciclos de execução e exportações em JSON.

## Campos & Modelo de Dados
| Campo             | Tipo        | Obrigatório | Regra / Observação                                               |
| :---------------- | :---------- | :---------- | :--------------------------------------------------------------- |
| `id`              | UUID / Long | Sim         | Identificador único                                              |
| `nome`            | String      | Sim         | Ex.: `Portal Bilhetagem`, `API Pagamentos`                       |
| `sigla`           | String      | Sim         | Prefixo curto para rastreabilidade e códigos (ex.: `BIL`, `PAY`) |
| `tipo_aplicacao`  | Enum        | Sim         | `WEB`, `MOBILE`, `API`, `DESKTOP`, `INTEGRACAO`                  |
| `repositorio_url` | String      | Não         | Referência de código/documentação (sem credenciais)              |
| `descricao_md`    | Markdown    | Não         | Fonte da verdade em Markdown (renderizar HTML sanitizado)        |
| `ativo`           | Boolean     | Sim         | Controla disponibilidade em novos cadastros e filtros padrão     |

## Regras de Negócio & Validações
- **Unicidade:** impedir dois sistemas ativos com o mesmo `nome` ou a mesma `sigla`.
- **Base da hierarquia:** ao criar um sistema, permitir vincular ou inicializar [[Ambientes]], [[Versões]] e [[Módulos e Submódulos]] para evitar registros órfãos.
- **Integridade e exportação:** sistemas já referenciados por casos de teste, execuções, bugs ou APIs devem ser inativados (`ativo = false`), nunca excluídos fisicamente, preservando o histórico e a exportação JSON em [[Configurações]].
- **UI & Markdown:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges de status (`#10B981` ativo / `#E11D48` inativo ou bloqueado).

## Fluxos Principais
1. **Cadastrar sistema:** informar nome, sigla, tipo de aplicação e notas em Markdown → salvar.
2. **Consultar/filtrar:** buscar por sigla, tipo ou status e acessar atalhos para ambientes, versões e APIs do sistema.
3. **Inativar:** alterar `ativo` para `false` exibindo contagem de dependências antes de confirmar.

## Critérios de Aceite
- [ ] Listagem exibe nome, sigla, tipo de aplicação, status e atalhos contextuais.
- [ ] Validação bloqueia duplicidade de `nome` ou `sigla` entre sistemas ativos.
- [ ] `descricao_md` salva Markdown e exibe prévia HTML sanitizada.
- [ ] Sistemas inativos continuam filtráveis no histórico e incluídos na exportação JSON.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Extras]] + [[Módulos e Submódulos]] antes de gerar migration, DTO, endpoint ou tela de Sistemas.