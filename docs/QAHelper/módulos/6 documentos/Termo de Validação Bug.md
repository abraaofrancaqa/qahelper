---
tipo: submodulo
sistema: QA Helper
modulo: Documentos
submodulo: Termo de Validação Bug
aliases:
  - Termo de Validação de Bug
  - Validação de Bug
  - Reteste de Bug
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - documentos
  - bug-validator
---

# Termo de Validação Bug

## Visão do Submódulo
- **Módulo pai:** [[Visao - Documentos]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos irmãos:** [[Proposta de nova Feature]], [[Termo de Reporte Bug]], [[Termo de Liberação Feature]]
- **Integra com:** [[Visao - Bugs]], [[Listagem & Kanban de Bugs]], [[Evidências & Logs vinculados]], [[Casos de Testes]], [[Ciclos de Testes]], [[Execução de Testes]], [[APIs do Sistema]], [[Sistemas]], [[Versões]], [[Ambientes]], [[Dispositivos]], [[Membros do Time]], [[Configurações]]

## Objetivo
Consolidar o reteste e o parecer formal de validação de defeitos (internos ou externos) em um **modelo fixo embutido** com botão **`Copiar`**, substituindo o antigo submódulo operacional `Validação de Bug (Reteste)` e mantendo histórico cumulativo por versão corrigida.

## Campos & Modelo de Dados
| Campo | Tipo | Obrigatório | Regra / Observação |
| :--- | :--- | :--- | :--- |
| `id` | UUID / Long | Sim | Identificador único do termo |
| `codigo_bug` | String | Sim | Referência do defeito (ex.: `BUG-042` ou chave externa) |
| `termo_reporte_id` | FK | Não | Vínculo com [[Termo de Reporte Bug]] de origem |
| `sistema_id` | FK | Sim | Vínculo com [[Sistemas]] |
| `versao_corrigida_id` | FK | Sim | Versão/release onde a correção foi aplicada em [[Versões]] |
| `ambiente_id` | FK | Sim | Ambiente de reteste em [[Ambientes]] (`HMG`, `SANDBOX`, etc.) |
| `dispositivo_id` | FK | Não | Aparelho, emulador ou navegador em [[Dispositivos]] |
| `caso_teste_codigo` | String | Não | Código vinculado (`CT-<MOD>-<SBM>-NNN`) quando aplicável |
| `api_id` | FK | Não | Endpoint validado em [[APIs do Sistema]] |
| `parecer` | Enum | Sim | `APROVADA`, `REPROVADA`, `BLOQUEADA` |
| `tentativa_reteste` | Integer | Sim | Número sequencial do reteste para o mesmo defeito (`1`, `2`, ...) |
| `validador_id` | FK | Sim | Responsável pela validação em [[Membros do Time]] |
| `cenario_reteste_md` | Markdown | Sim | Passos executados e condições do reteste (HTML sanitizado) |
| `evidencias_resumo_md` | Markdown | Não | Referência às capturas, logs ou payloads em [[Evidências & Logs vinculados]] |
| `ressalvas_md` | Markdown | Não | Observações, efeitos colaterais ou motivo da reprovação/bloqueio |
| `atualizado_em` | Timestamp | Sim | Última alteração |

## Modelo Fixo (Saída Copiável)
O sistema monta automaticamente o texto a partir do modelo fixo embutido (sem aba `Templates`):

```markdown
### Termo de Validação de Bug — {{codigo_bug}}
- **Sistema / Versão Corrigida:** {{sistema}} — {{versao_corrigida}}
- **Ambiente / Dispositivo:** {{ambiente}} / {{dispositivo}}
- **Caso / API:** {{caso_teste_codigo}} | {{api_rota}}
- **Tentativa de Reteste:** #{{tentativa_reteste}}
- **Parecer:** {{parecer}}
- **Validador:** {{validador}}

#### Cenário Executado
{{cenario_reteste_md}}

#### Evidências & Logs
{{evidencias_resumo_md}}

#### Ressalvas / Observações
{{ressalvas_md}}