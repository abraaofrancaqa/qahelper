---
tipo: submodulo
sistema: QA Helper
modulo: Anotações
submodulo: Anotações Avulsas
aliases:
  - Notas Avulsas
  - Rascunhos de QA
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - anotacoes
  - notas
---
 
# Anotações Avulsas

## Visão do Submódulo
- **Módulo pai:** [[Visao - anotacoes]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos irmãos:** [[Registros de Daily]]
- **Integra com:** [[Proposta de nova Feature]], [[Termo de Reporte Bug]], [[Casos de Testes]], [[Sistemas]]

## Objetivo
Oferecer um bloco de notas rápido em Markdown para investigações, comandos, hipóteses de teste, reuniões pontuais e rascunhos antes de virarem caso de teste, bug ou documento formal.

## Campos & Modelo de Dados
| Campo           | Tipo         | Obrigatório | Regra / Observação                                        |
| :-------------- | :----------- | :---------- | :-------------------------------------------------------- |
| `id`            | UUID / Long  | Sim         | Identificador único                                       |
| `titulo`        | String       | Sim         | Título curto para busca e listagem                        |
| `sistema_id`    | FK           | Não         | Vínculo opcional com [[Sistemas]]                         |
| `tags_json`     | Array / JSON | Não         | Marcadores livres (ex.: `pix`, `appium`, `regressao`)     |
| `conteudo_md`   | Markdown     | Sim         | Fonte da verdade em Markdown (renderizar HTML sanitizado) |
| `fixada`        | Boolean      | Sim         | Destaca notas de consulta frequente                       |
| `atualizado_em` | Timestamp    | Sim         | Última alteração                                          |

## Regras de Negócio & Validações
- **Sem rigidez inicial:** permitir salvar rascunhos sem exigir versão ou ambiente, mantendo busca por título, tags e texto.
- **Evolução de artefato:** facilitar referência manual ou conversão para [[Casos de Testes]].
- **Exportação JSON:** incluída no escopo de `anotacoes` em [[Configurações]].

## Fluxos Principais
1. **Criar nota rápida:** informar título e `conteudo_md` → aplicar tags/fixar (opcional) → salvar.
2. **Buscar e revisar:** filtrar por sistema, tag ou fixadas e visualizar HTML sanitizado.

## Critérios de Aceite
- [ ] Editor aceita Markdown com prévia sanitizada e não perde formatação ao reabrir.
- [ ] Notas fixadas aparecem no topo da listagem.
- [ ] Busca textual encontra termos presentes em título, tags ou `conteudo_md`.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - anotacoes]] antes de gerar migration, DTO, endpoint ou tela.