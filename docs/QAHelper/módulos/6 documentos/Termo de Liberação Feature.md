---
tipo: submodulo
sistema: QA Helper
modulo: Documentos
submodulo: Termo de Liberação Feature
aliases:
  - Termo de Liberação
  - Release Sign-off Feature
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - documentos
  - liberacao
---

# Termo de Liberação Feature

## Visão do Submódulo
- **Módulo pai:** [[Visao - Documentos]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Documentos irmãos:** [[Proposta de nova Feature]], [[Termo de Reporte Bug]], [[Termo de Validação Bug]]
- **Origem / Integração:** [[Execução de Testes]], [[Casos de Testes]], [[Listagem & Kanban de Bugs]], [[Relatório de Execução de Testes]], [[Versões]], [[Ambientes]]

## Objetivo
Registrar o parecer formal de qualidade para liberação de uma feature, consolidando cobertura de testes, bugs abertos/contornados, riscos residuais e aprovação final.

## Campos & Modelo de Dados
| Campo | Tipo | Obrigatório | Regra / Observação |
| :--- | :--- | :--- | :--- |
| `id` | UUID / Long | Sim | Identificador único |
| `sistema_id` | FK | Sim | Vínculo com [[Sistemas]] |
| `versao_id` | FK | Sim | Vínculo com [[Versões]] |
| `ambiente_id` | FK | Sim | Ambiente validado em [[Ambientes]] |
| `parecer` | Enum | Sim | `APROVADA`, `APROVADA_COM_RESSALVAS`, `BLOQUEADA` |
| `conteudo_md` | Markdown | Sim | Resumo de execução, pendências e riscos residuais |
| `aprovador_id` | FK | Sim | Responsável em [[Membros do Time]] |
| `data_emissao` | Timestamp | Sim | Data/hora do registro |

## Regras de Negócio & Validações
- **Ressalvas explícitas:** `APROVADA_COM_RESSALVAS` ou `BLOQUEADA` exigem justificativa e referência aos bugs em [[Listagem & Kanban de Bugs]] ou [[Pontos de atenção]].
- **Markdown:** preservar `conteudo_md` e sanitizar HTML na prévia/impressão.
- **Exportação JSON:** incluída no escopo de `documentos` em [[Configurações]].

## Fluxos Principais
1. **Consolidar aceite:** selecionar sistema, versão, ambiente e template → revisar execuções/bugs vinculados → registrar parecer.
2. **Revisar / exportar:** visualizar documento renderizado e exportar/imprimir conforme necessidade.

## Critérios de Aceite
- [ ] Documento vincula sistema, versão, ambiente e responsável.
- [ ] Validação impede parecer com ressalvas/bloqueio sem detalhamento em `conteudo_md`.
- [ ] Prévia em HTML sanitizado respeita a paleta dark do sistema.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Documentos]] + [[Execução de Testes]] antes de gerar endpoints ou telas.