---
tipo: submodulo
sistema: QA Helper
modulo: Massa de Dados
submodulo: Coleção de Payloads & Cenários Sandbox
aliases:
  - Payloads Sandbox
  - Cenários de Teste JSON
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - massa-de-dados
  - payloads
---

# Coleção de Payloads & Cenários Sandbox

## Visão do Submódulo
- **Módulo pai:** [[Visao - Massa de Dados]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulo irmão:** [[Usuários e Credenciais por Ambiente]]
- **Integra com:** [[Sistemas]], [[Ambientes]], [[APIs do Sistema]], [[Casos de Testes]], [[Execução de Testes]], [[Configurações]]

## Objetivo
Manter uma biblioteca reutilizável de payloads JSON, exemplos de requisição/resposta e cenários de sandbox (positivos, negativos, borda e anti-fraude) vinculados às rotas catalogadas em [[APIs do Sistema]].

## Campos & Modelo de Dados
| Campo | Tipo | Obrigatório | Regra / Observação |
| :--- | :--- | :--- | :--- |
| `id` | UUID / Long | Sim | Identificador único |
| `titulo` | String | Sim | Ex.: `Pix Sandbox - Aprovado`, `Cadastro - E-mail Temporário (400)` |
| `sistema_id` | FK | Sim | Vínculo com [[Sistemas]] |
| `ambiente_id` | FK | Não | Vínculo opcional com [[Ambientes]] |
| `api_id` | FK | Não | Vínculo opcional com [[APIs do Sistema]] |
| `tipo_cenario` | Enum | Sim | `POSITIVO`, `NEGATIVO`, `BORDA`, `ANTIFRAUDE`, `MOCK` |
| `payload_json` | JSON | Sim | Corpo de exemplo validado como JSON |
| `observacoes_md` | Markdown | Não | Headers esperados ou notas de uso (HTML sanitizado) |
| `ativo` | Boolean | Sim | Controla exibição na seleção |

## Regras de Negócio & Validações
- **JSON válido e limpo:** validar sintaxe JSON ao salvar e bloquear tokens/chaves de API dentro de `payload_json`.
- **Reuso em casos:** referenciado por `payload_ref_id` em [[Casos de Testes]].
- **Exportação JSON:** incluído no escopo `massa_de_dados` em [[Configurações]].

## Critérios de Aceite
- [ ] Validação rejeita JSON inválido ou credenciais evidentes.
- [ ] Listagem filtra por sistema, ambiente, API ([[APIs do Sistema]]) e tipo de cenário.
- [ ] `observacoes_md` preserva Markdown e renderiza HTML sanitizado.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Massa de Dados]] + [[APIs do Sistema]].