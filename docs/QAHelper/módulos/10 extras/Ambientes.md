---
tipo: submodulo
sistema: QA Helper
modulo: Configurações e Cadastros
submodulo: Ambientes
aliases:
  - Ambiente
  - Cadastro de Ambiente
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - cadastros
  - ambientes
---

# Ambientes (Cadastro de Ambiente)

## Visão do Submódulo
- **Módulo pai:** [[Visao - Extras]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Cadastros irmãos:** [[Sistemas]], [[Versões]], [[Dispositivos]], [[Membros do Time]], [[Configurações]]
- **Consumo operacional:** [[Execução de Testes]], [[Termo de Reporte Bug]], [[Usuários e Credenciais por Ambiente]], [[Coleção de Payloads & Cenários Sandbox]], [[Integração via API]]

## Objetivo
Padronizar e centralizar os ambientes utilizados nas rotinas de QA (como `DEV`, `HMG`, `SANDBOX` e `PRD` apenas para consulta), evitando URLs soltas, nomes inconsistentes e mistura de evidências entre contextos.

## Campos & Modelo de Dados
| Campo | Tipo | Obrigatório | Regra / Observação |
| :--- | :--- | :--- | :--- |
| `id` | UUID / Long | Sim | Identificador único |
| `sistema_id` | FK | Sim | Vínculo com [[Sistemas]] |
| `nome` | String | Sim | Ex.: `Homologação Principal`, `Sandbox Pix` |
| `codigo` | String | Sim | Sigla curta (`DEV`, `HMG`, `SBX`, `PRD`) |
| `tipo` | Enum | Sim | `DEV`, `HMG`, `SANDBOX`, `PRD` |
| `base_url` | String | Não | URL base sem tokens, senhas ou query strings sensíveis |
| `descricao_md` | Markdown | Não | Fonte da verdade em Markdown (renderizar HTML sanitizado) |
| `ativo` | Boolean | Sim | Controla disponibilidade em novos cadastros e execuções |

## Regras de Negócio & Validações
- **Unicidade:** impedir dois ambientes ativos com o mesmo `codigo` dentro do mesmo `sistema_id`.
- **Segurança:** bloquear segredos, credenciais ou chaves na `base_url` e em `descricao_md`; credenciais ficam em [[Usuários e Credenciais por Ambiente]].
- **Integridade e exportação:** ambientes já usados em [[Execução de Testes]] deve ser inativados (`ativo = false`), nunca removidos fisicamente, preservando histórico e exportação JSON em [[Configurações]].
- **UI & Markdown:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges de status (`#10B981` ativo / `#E11D48` inativo ou alerta).

## Fluxos Principais
1. **Criar ambiente:** escolher sistema → preencher nome, código, tipo e `base_url` → escrever notas em Markdown → salvar.
2. **Editar/filtrar:** filtrar por sistema ou status (`ativo`/`inativo`) e ajustar URL ou observações.
3. **Inativar:** alternar `ativo` para `false` exibindo aviso quando houver execuções, bugs ou massa de dados vinculados.

## Critérios de Aceite
- [ ] Tabela exibe sistema, código, tipo, URL base e status de ativação.
- [ ] Validação impede duplicidade de `codigo` ativo no mesmo sistema e URLs malformadas.
- [ ] `descricao_md` salva Markdown e exibe prévia HTML sanitizada.
- [ ] Ambientes inativos não aparecem por padrão em novas execuções, mas continuam filtráveis no histórico.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Extras]] + [[Sistemas]] antes de gerar migration, DTO, endpoint ou tela.