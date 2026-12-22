---
tipo: submodulo
sistema: QA Helper
modulo: Massa de Dados
submodulo: Usuários e Credenciais por Ambiente
aliases:
  - Credenciais de Teste
  - Perfis por Ambiente
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - massa-de-dados
  - credenciais
---

# Usuários e Credenciais por Ambiente

## Visão do Submódulo
- **Módulo pai:** [[Visao - Massa de Dados]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulo irmão:** [[Coleção de Payloads & Cenários Sandbox]]
- **Integra com:** [[Sistemas]], [[Ambientes]], [[Casos de Testes]], [[Execução de Testes]], [[Configurações]]

## Objetivo
Catalogar perfis e contas de teste segmentados por sistema e ambiente (`DEV`, `HMG`, `SANDBOX`) para acelerar validações manuais e automatizadas sem recorrer a anotações soltas ou dados reais de produção.

## Campos & Modelo de Dados
| Campo | Tipo | Obrigatório | Regra / Observação |
| :--- | :--- | :--- | :--- |
| `id` | UUID / Long | Sim | Identificador único |
| `sistema_id` | FK | Sim | Vínculo com [[Sistemas]] |
| `ambiente_id` | FK | Sim | Vínculo com [[Ambientes]] |
| `perfil` | String | Sim | Ex.: `QA_PADRAO`, `ADMIN`, `BLOQUEADO`, `PENDENTE` |
| `identificador_usuario` | String | Sim | Login, e-mail sintético ou matrícula de teste |
| `referencia_cofre_ou_segredo` | String | Não | Referência ao cofre/secret manager (evitar senha em texto plano) |
| `observacoes_md` | Markdown | Não | Permissões, restrições ou comportamento esperado (HTML sanitizado) |
| `ativo` | Boolean | Sim | Indica se a conta está disponível para uso |

## Regras de Negócio & Validações
- **Proibição de produção:** bloquear cadastro de credenciais de `PRD` ou dados sensíveis reais.
- **Mascaramento na exportação:** a exportação JSON em [[Configurações]] deve omitir ou mascarar campos secretos antes de gerar o arquivo.
- **UI & Markdown:** manter superfícies escuras (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges de status.

## Fluxos Principais
1. **Cadastrar perfil:** selecionar sistema e ambiente → informar perfil e identificador → adicionar notas em Markdown → salvar.
2. **Consultar durante execução:** filtrar por sistema, ambiente ou perfil durante [[Execução de Testes]].

## Critérios de Aceite
- [ ] Listagem exibe sistema, ambiente, perfil, identificador e status.
- [ ] Nenhum segredo em texto plano é exposto na exportação JSON.
- [ ] `observacoes_md` preserva Markdown e renderiza HTML sanitizado.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Massa de Dados]] + [[Ambientes]] + [[Configurações]].