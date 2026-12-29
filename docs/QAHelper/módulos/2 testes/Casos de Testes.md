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
## Objetivo

Listar, filtrar, criar, editar e duplicar casos de teste, organizados pela hierarquia Módulo → Submódulo.

## Estrutura da tela

- **Barra superior:** busca por código ou título, filtro de módulo, filtro de submódulo e botão **Novo caso**.
- **Blocos de módulo:** sigla, nome e total de casos exibidos.
- **Linhas de submódulo:** retráteis, com nome, quantidade de casos e botão **+ Caso**.
- **Casos:** código, título e ações **Duplicar** e **Editar**.

## Filtros

- O filtro de submódulo mostra apenas os submódulos do módulo selecionado. Ao trocar o módulo, ele volta para “Todos os submódulos”.
- A busca considera o código e o título do caso e expande os submódulos com resultado.
- Sem resultados, a tela exibe “Nenhum caso encontrado”.

## Frame de cadastro e edição

|   |   |   |
|---|---|---|
|Campo|Formato|Obrigatório|
|Módulo|Seleção|Sim|
|Submódulo|Seleção dependente do módulo|Sim|
|Título do cenário|Texto|Sim|
|Tipo|Funcional ou Regressão (exemplos do protótipo)|Sim|
|Execução|Manual, Automação ou Manual + Automação|Sim|
|Prioridade|Baixa, Média, Alta ou Crítica|Sim|
|Pré-condições|Texto longo|Não|
|Passos|Texto longo|Sim|
|Resultado esperado|Texto longo|Sim|

## Comportamento por ação

|   |   |
|---|---|
|Ação|Comportamento|
|Novo caso|Abre o frame, usando os filtros ativos como preenchimento inicial.|
|+ Caso|Abre o frame com o módulo e o submódulo da linha.|
|Editar|Abre com os dados do caso; módulo e submódulo ficam bloqueados.|
|Duplicar|Copia os dados, acrescenta “(cópia)” ao título e permite escolher outro destino.|
|Cancelar|Fecha o frame sem salvar.|

## Regras do código

- Formato: `CT-<MOD>-<SBM>-NNN`, com sequência por sistema, módulo e submódulo.
- No frame, o código aparece como prévia. O número definitivo é gerado pelo backend ao salvar.
- Módulo e submódulo não mudam na edição porque compõem o código.

## Pontos a definir na implementação

O protótipo usa dados de exemplo e não grava informações. Ele também não inclui os itens abaixo, presentes na tela atual:

- Seleção de sistema
- Payload Ref ID (referência à massa de dados)
- Marcação Ativo
- Filtros de tipo e prioridade
- Lista completa de tipos de teste