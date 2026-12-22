---
tipo: submodulo
sistema: QA Helper
modulo: Início
submodulo: Dashboard
aliases:
  - Início
  - Painel
  - Visão Executiva QA
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - inicio
  - dashboard
---

# Dashboard (Início)

## Visão do Submódulo
- **Módulo pai:** [[Visao - Inicio]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulo irmão:** nenhum (módulo de entrada da SPA)
- **Integra com:** [[Casos de Testes]], [[Execução de Testes]], [[Listagem & Kanban de Bugs]], [[Termo de Validação Bug]], [[Minhas Atividades]], [[Pontos de atenção]], [[Registros de Daily]], [[Relatório de Execução de Testes]], [[Sistemas]], [[Versões]], [[Ambientes]]

## Objetivo
Oferecer uma visão consolidada e em tempo real da operação de QA ao abrir o QA Helper, permitindo filtrar o contexto ativo (`Sistema`, `Versão`, `Ambiente`), acompanhar KPIs críticos e disparar ações rápidas sem perder o fluxo do dia.

## Campos & Modelo de Dados (Filtro & Agregação)
| Parâmetro / Bloco | Tipo    | Obrigatório | Regra / Observação                                         |
| :---------------- | :------ | :---------- | :--------------------------------------------------------- |
| `sistema_id`      | FK      | Não         | Filtro global de [[Sistemas]] (vazio = todos os ativos)    |
| `versao_id`       | FK      | Não         | Filtro de [[Versões]] vinculado ao sistema selecionado     |
| `ambiente_id`     | FK      | Não         | Filtro de [[Ambientes]] para métricas de execução/bugs     |
| `periodo_dias`    | Integer | Sim         | Janela de atividade recente (padrão: `7` ou `30` dias)     |
| `kpis_resumo`     | Objeto  | Sim         | Contagens agregadas de casos, execuções, bugs e atividades |
| `acoes_recentes`  | Lista   | Sim         | Últimos registros de daily, execuções e alterações de bugs |

## Blocos & Widgets do Painel
1. **Cards de KPI (topo):**
   - **Casos de Teste:** total cadastrado e taxa de cobertura por módulo.
   - **Execução de Testes:** percentual de `Aprovado`, `Falhou`, `Bloqueado` e `Pendente` no recorte.
   - **Bugs Ativos:** total em aberto/reteste com destaque para `CRITICA` e `ALTA`.
   - **Atividades & Riscos:** pendências em [[Minhas Atividades]] e itens abertos em [[Pontos de atenção]].
2. **Gráficos de acompanhamento:**
   - Distribuição de execuções por status e evolução de bugs por severidade (usando a escala semântica e roxa do design system).
3. **Listas rápidas de contexto:**
   - **Pontos de atenção prioritários:** atalho direto para [[Pontos de atenção]].
   - **Últimas Dailies:** acesso rápido ao bloco `ANO → MÊS → DIA` de [[Registros de Daily]].
   - **Execuções recentes:** link direto para [[Execução de Testes]].
4. **Ações rápidas globais (header):**
   - **+ Cadastrar Caso de Teste** (abre fluxo de [[Casos de Testes]]).
   - **+ Registro de Daily** (abre modal/tela pré-preenchida de [[Registros de Daily]]).

## Regras de Negócio & Validações
- **Consistência de filtros:** alterar `sistema_id` deve limpar ou revalidar `versao_id` e `ambiente_id` para evitar combinações inválidas.
- **Read-only agregado:** o Dashboard não duplica regras de escrita; toda criação ou edição delega ao módulo de origem.
- **Segurança & Markdown:** resumos exibidos no painel devem usar texto plano truncado ou HTML sanitizado.
- **UI:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges semânticos (`#10B981`, `#E11D48`, `#14B8A6`, `#8B5CF6`).

## Fluxos Principais
1. **Entrar e filtrar:** selecionar sistema, versão ou ambiente no topo do painel → atualizar KPIs, gráficos e listas rápidas.
2. **Tratar bloqueio:** clicar em um item de [[Pontos de atenção]] ou bug crítico → abrir o submódulo correspondente já filtrado.
3. **Registrar rotina:** usar **+ Cadastrar Caso de Teste** ou **+ Registro de Daily** no canto superior direito.

## Critérios de Aceite
- [ ] Painel carrega KPIs, gráficos e listas rápidas sem quebrar quando não há dados no recorte (estado vazio claro).
- [ ] Filtros de sistema, versão e ambiente atualizam todos os widgets de forma consistente.
- [ ] Botões globais **+ Cadastrar Caso de Teste** e **+ Registro de Daily** ficam acessíveis em qualquer rota da SPA.
- [ ] Nenhum dado sensível ou token aparece em tooltips, logs ou payloads do painel.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Inicio]] + [[Execução de Testes]] + [[Listagem & Kanban de Bugs]] antes de criar endpoints agregados, queries ou componentes de dashboard.