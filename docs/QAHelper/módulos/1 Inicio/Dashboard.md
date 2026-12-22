---
tipo: modulo-overview
sistema: QA Helper
modulo: Início
aliases:
  - Início
  - 01-Inicio
  - Visão Início
  - Visão Dashboard
status: em-desenvolvimento
tags:
  - qa-helper
  - modulo
  - inicio
  - dashboard
---
# 01 - Visão Geral — Início (Dashboard)

## Objetivo do Módulo
Servir como ponto de entrada operacional e executivo da SPA do **QA Helper**, consolidando KPIs em tempo real de testes, bugs, atividades e riscos com filtros globais de contexto (sistema_id, versao_id, ambiente_id) e atalhos rápidos para as rotinas do dia.

> **Rota:** / (Dashboard)  
> **Layout:** SPA em Dark Mode com **Sidebar retrátil** (módulos expansíveis em formato *accordion* + controle global de **Expandir todos / Recolher todos**) e **Top Header fixo**.

---

## Interconexões (Grafo)
- **Módulo pai:** [[00-QA-Helper-Visao-Geral|00-QA-Helper-Visao-Geral]]
- **Submódulo:** [[Dashboard]]
- **Integra com:**
  - [[Dashboard]]
  - [[Módulos e Submódulos]], [[Casos de Testes]], [[Ciclos de Testes]], [[Execução de Testes]], [[Checklists & Suites de Regressão]]
  - [[Listagem & Kanban de Bugs]], [[Evidências & Logs vinculados]]
  - [[Minhas Atividades]], [[Pontos de atenção]]
  - [[Registros de Daily]], [[Anotações Avulsas]]
  - [[Proposta de nova Feature]], [[Termo de Liberação Feature]], [[Termo de Reporte Bug]], [[Termo de Validação Bug]]
  - [[Relatório de Execução de Testes]], [[Relatório de Liberação de Versão]]
  - [[Usuários e Credenciais por Ambiente]], [[Coleção de Payloads & Cenários Sandbox]]
  - [[Integração via API]], [[APIs do Sistema]]
  - [[Sistemas]], [[Ambientes]], [[Versões]], [[Membros do Time]], [[Dispositivos]], [[Configurações]]

---

## Regras Gerais
1. **Camada de leitura agregada:** o painel atua exclusivamente como visualização consolidada — criação e edição são sempre delegadas aos módulos de origem.
2. **Consistência cruzada de filtros:** os filtros globais de sistema_id, versao_id e ambiente_id mantêm sincronização entre todos os KPIs, gráficos e listas rápidas.
3. **Ações globais no cabeçalho:** os atalhos **+ Cadastrar Caso de Teste** e **+ Registro de Daily** ficam acessíveis a partir de qualquer rota da SPA.
4. **Identidade visual:** segue a paleta do tema escuro (#1A1A1A, #454443, #2B2A29), ação primária (#2563EB) e badges semânticos (#10B981, #E11D48, #14B8A6, #8B5CF6).

---

## Estrutura da Interface

### 1. Navegação Global (Moldura da SPA)
- **Sidebar Retrátil:**
  - Botão de colapso/expansão da barra lateral (ex.: Recolher menu / Expandir menu, com atalho opcional e persistência de estado).
  - **Controles de árvore nos módulos:** botões **Expandir todos** e **Recolher todos** (ou toggle único alternando o estado) no topo da lista de módulos, abrindo ou fechando todos os *accordions* de uma vez.
  - Estado expandido: exibe logo, controles globais da árvore, rótulos e submenus expansíveis (*accordion*).
  - Estado recolhido: exibe apenas ícones com *tooltips* ao passar o mouse (e oculta/condensa os controles de árvore em *popover* ou reabre ao expandir).
  - Organização por módulos (sem páginas de visão):
    - **01 — Início:** [[Dashboard]]
    - **02 — Testes:** [[Módulos e Submódulos]], [[Casos de Testes]], [[Ciclos de Testes]], [[Execução de Testes]], [[Checklists & Suites de Regressão]]
    - **03 — Bugs:** [[Listagem & Kanban de Bugs]], [[Evidências & Logs vinculados]]
    - **04 — Atividades:** [[Minhas Atividades]], [[Pontos de atenção]]
    - **05 — Anotações:** [[Registros de Daily]], [[Anotações Avulsas]]
    - **06 — Documentos:** [[Proposta de nova Feature]], [[Termo de Liberação Feature]], [[Termo de Reporte Bug]], [[Termo de Validação Bug]]
    - **07 — Relatórios:** [[Relatório de Execução de Testes]], [[Relatório de Liberação de Versão]]
    - **08 — Massa de Dados:** [[Usuários e Credenciais por Ambiente]], [[Coleção de Payloads & Cenários Sandbox]]
    - **09 — Integrações e Automação:** [[Integração via API]], [[APIs do Sistema]]
    - **10 — Extras:** [[Sistemas]], [[Ambientes]], [[Versões]], [[Membros do Time]], [[Dispositivos]], [[Configurações]]
- **Top Header Fixo:**
  - Breadcrumb dinâmico da rota atual.
  - Filtros globais de contexto: **sistema_id (Projeto/Sistema)**, **versao_id (Versão)** e **ambiente_id (Ambiente)**.
  - Campo de **Busca Rápida** (global).
  - Ações globais: **+ Cadastrar Caso de Teste** e **+ Registro de Daily**.

---

### 2. Seções do Dashboard

#### A. Cards de KPIs (Resumo Executivo)
Exibe os indicadores principais filtrados pelo contexto ativo (sistema_id, versao_id, ambiente_id):
- **Total de Casos de Teste** 
- **Taxa de Aprovação / Execuções** (Pass vs. Fail)
- **Bugs Abertos / Críticos**
- **Atividades & Riscos** (pendências e impedimentos ativos)
- **Cobertura por Plataforma** (Web, API, Mobile)

#### B. Comparativo de Bugs por Versão
Bloco visual dedicado à evolução de defeitos nas **últimas 3 versões** do sistema, segmentado por camada:
- **Web**
- **API**
- **Mobile**

Permite identificar rapidamente regressões e tendências de estabilidade entre releases.

#### C. Execuções Recentes
Tabela/lista compacta com as últimas rodadas de teste:
- ID do caso (CT-...) e título resumido
- Plataforma / Módulo
- Status (Aprovado, Reprovado, Bloqueado, Em andamento) com badge semântico
- Responsável e data/hora
- Atalho para abrir os detalhes ou acessar [[Execução de Testes]].


## Tokens de Design & Paleta (Dark Mode)

### Base & Superfícies (Carbon Fiber)
| Uso                                      | Hex     |
| :--------------------------------------- | :------ |
| Fundo principal (Canvas)                 | #1A1A1A |
| Superfície secundária (Sidebar / Header) | #2B2A29 |
| Cards e containers elevados              | #454443 |
| Bordas / Divisores                       | #545352 |
| Hover / Estados ativos neutros           | #5C5A58 |

### Tipografia
| Uso                       | Hex     |
| :------------------------ | :------ |
| Texto primário            | #F5F5F5 |
| Texto secundário          | #B8B6B4 |
| Texto desabilitado / Meta | #7A7876 |

### Destaques & Semântica
| Papel                         | Hex / RGBA                                                 |
| :---------------------------- | :--------------------------------------------------------- |
| Ação primária (Azul)          | #2563EB / #3B82F6                                          |
| Destaque / Info (Turquesa)    | #14B8A6 / #2DD4BF                                          |
| Sucesso / Aprovado (Verde)    | #10B981 (bg: rgba(16, 185, 129, 0.15) ou #19322A)          |
| Erro / Bug Crítico (Vermelho) | #E11D48 / #F43F5E (bg: rgba(225, 29, 72, 0.15) ou #381A21) |
| Acento monocromático (Roxo)   | #C4B5FD, #8B5CF6, #7C3AED, #5B21B6, #2E1065                |

---

## Critérios de Aceite / Comportamento
1. A sidebar deve recolher e expandir suavemente sem quebrar o alinhamento do conteúdo principal.
2. No modo recolhido, os ícones devem exibir *tooltips* identificando o módulo.
3. Os módulos com subitens devem abrir/fechar em formato *accordion* individualmente.
4. Os botões **Expandir todos** e **Recolher todos** na seção de módulos devem alterar o estado de todos os grupos expansíveis simultaneamente, mantendo a rota ativa visível/destacada.
5. A alteração de qualquer filtro global (sistema_id, versao_id ou ambiente_id) deve atualizar de forma consistente todos os KPIs, o comparativo de bugs das últimas 3 versões e a lista de execuções recentes.
6. Nenhuma mutação direta (criação/edição de registros) deve ocorrer dentro do Dashboard; os botões **+ Cadastrar Caso de Teste** e **+ Registro de Daily** delegam a ação para seus respectivos módulos/modais de origem.
7. A interface deve manter contraste adequado em dark mode seguindo os tokens definidos acima.


## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Dashboard]] antes de alterar queries agregadas, DTOs de resumo ou componentes de KPIs/gráficos.


## Relacionados
- [[00-QA-Helper-Visao-Geral|00-QA-Helper-Visao-Geral]]
- [[Dashboard]]
- [[Módulos e Submódulos]]
- [[Casos de Testes]]
- [[Ciclos de Testes]]
- [[Execução de Testes]]
- [[Checklists & Suites de Regressão]]
- [[Listagem & Kanban de Bugs]]
- [[Evidências & Logs vinculados]]
- [[Minhas Atividades]]
- [[Pontos de atenção]]
- [[Registros de Daily]]
- [[Anotações Avulsas]]
- [[Proposta de nova Feature]]
- [[Termo de Liberação Feature]]
- [[Termo de Reporte Bug]]
- [[Termo de Validação Bug]]
- [[Relatório de Execução de Testes]]
- [[Relatório de Liberação de Versão]]
- [[Usuários e Credenciais por Ambiente]]
- [[Coleção de Payloads & Cenários Sandbox]]
- [[Integração via API]]
- [[APIs do Sistema]]
- [[Sistemas]]
- [[Ambientes]]
- [[Versões]]
- [[Membros do Time]]
- [[Dispositivos]]
- [[Configurações]]