---
tipo: visao-geral
sistema: QA Helper
aliases:
  - QA Helper
  - Visão Geral
  - Índice QA Helper
status: em-desenvolvimento
tags:
  - qa-helper
  - visao-geral
  - indice
---
# 00 - QA Helper — Visão Geral da Arquitetura

## Objetivo do Sistema
Plataforma web (**SPA**) para gestão completa do ciclo de vida de QA: estruturação de testes, ciclos manuais e automatizados, rastreamento e reteste de bugs, documentação formal padronizada, registros de daily, massa de dados, integrações com automação e relatórios consolidados.

---

## Stack, Ferramentas & Padrões Técnicos
- **Frontend (SPA):** React e Tailwind CSS (tema escuro em Carbon Fiber: '#1A1A1A', '#454443', '#2B2A29'; bordas/hover #545352 / '#5C5A58'; ação primária '#2563EB' / '#3B82F6'; destaques '#14B8A6' / '#2DD4BF'; badges semânticos '#10B981', '#E11D48', '#8B5CF6').
- **Backend:** Java e Spring Boot.
- **Persistência:** Hibernate e Spring Data JPA (com suporte a migrações versionadas e validação de schema quando aplicável).
- **Banco de Dados:** PostgreSQL com IDs UUID / Long e constraints transacionais para códigos sequenciais.
- **Documentação das APIs:** Swagger UI + OpenAPI.
- **Infraestrutura & Execução:** Docker Compose (porta 2711) com volumes persistentes e automação local em Windows (PowerShell / Git Bash / .bat).
- **Persistência Textual:** campos ricos armazenados em Markdown (conteudo_md / descricao_md / detalhes_md) e renderizados como HTML sanitizado.
- **Automação & Integrações (CI/CD / API):** suporte a webhooks/REST para pipelines e suítes de teste (ex.: Robot Framework com JSONLibrary, Appium com UiAutomator2, Postman e coleções/payloads em JSON).
- **Documentação & Engenharia:** Markdown estruturado no Obsidian com [[wikilinks]], padronização formal (ABNT quando aplicável) e exportação JSON por escopo.

---

## Navegação Global & Comportamento da SPA
- **Sidebar Retrátil:**
  - Botão de colapso/expansão da barra lateral com transição suave e sem quebra do alinhamento do conteúdo principal.
  - Estado expandido: exibe logo, controles globais da árvore, rótulos e submenus expansíveis (*accordion*).
  - Estado recolhido: exibe apenas ícones com *tooltips* ao passar o mouse.
  - **Controles de módulos (Expandir / Recolher todos):** botões **Expandir todos** e **Recolher todos** no topo da lista de módulos para abrir ou fechar todos os *accordions* simultaneamente, preservando o destaque da rota ativa.
- **Top Header Fixo:**
  - Breadcrumb dinâmico da rota atual.
  - Filtros globais de contexto: sistema_id, versao_id e ambiente_id.
  - Busca rápida global.
  - **Atalhos globais:** **+ Cadastrar Caso de Teste** e **+ Registro de Daily** acessíveis no canto superior direito em qualquer rota.
- **Regra de Rotas vs. Cofre:** as notas Visao - (Módulo) existem no grafo do Obsidian para documentação e contexto de IA, mas não são expostas como telas/páginas avulsas na navegação da SPA.

---

## Mapa de Módulos (Grafo do Cofre)

- **01 — Início**
  - [[Visao - Inicio]]
  - [[Dashboard]]
- **02 — Testes**
  - [[Visao - Testes]]
  - [[Módulos e Submódulos]]
  - [[Casos de Testes]]
  - [[Ciclos de Testes]]
  - [[Execução de Testes]]
  - [[Checklists & Suites de Regressão]]
- **03 — Bugs**
  - [[Visao - Bugs]]
  - [[Listagem & Kanban de Bugs]]
  - [[Evidências & Logs vinculados]]
- **04 — Atividades**
  - [[Visao - Atividades]]
  - [[Minhas Atividades]]
  - [[Pontos de atenção]]
- **05 — Anotações**
  - [[Visao - anotacoes]]
  - [[Registros de Daily]]
  - [[Anotações Avulsas]]
- **06 — Documentos (modelos fixos)**
  - [[Visao - Documentos]]
  - [[Proposta de nova Feature]]
  - [[Termo de Liberação Feature]]
  - [[Termo de Reporte Bug]]
  - [[Termo de Validação Bug]]
- **07 — Relatórios**
  - [[Visao - Relatorios]]
  - [[Relatório de Execução de Testes]]
  - [[Relatório de Liberação de Versão]]
- **08 — Massa de Dados**
  - [[Visao - Massa de Dados]]
  - [[Usuários e Credenciais por Ambiente]]
  - [[Coleção de Payloads & Cenários Sandbox]]
- **09 — Integrações e Automação**
  - [[Visao - Integracoes]]
  - [[Integração via API]]
  - [[APIs do Sistema]]
- **10 — Extras (Cadastros & Configurações)**
  - [[Visao - Extras]]
  - [[Sistemas]]
  - [[Ambientes]]
  - [[Versões]]
  - [[Membros do Time]]
  - [[Dispositivos]]
  - [[Configurações]]

---

## Regras Arquiteturais Globais
1. **Identificação de Casos de Teste:** geração transacional e imutável no padrão CT-MOD-SBM-NNN (ex.: CT-USR-LGN-001), incrementando por (sistema_id, modulo_id, submodulo_id).
2. **Sem aba Templates:** documentos e termos (como [[Termo de Reporte Bug]] e [[Termo de Validação Bug]]) usam modelos fixos embutidos no sistema, com botão **Copiar** direto para a área de transferência.
3. **Registros de Daily:** textarea pré-preenchida com membros ativos em ordem de id (Nome (Função) - \n1. ), botões de vínculo rápido ([[Minhas Atividades]] e [[Pontos de atenção]]) e histórico em blocos aninhados (YYYY → MM - Nome → DD-MM-YYYY).
4. **Ciclos de Testes & Automação:** disparo via [[Integração via API]] com chave de idempotência (external_run_id) para evitar ciclos duplicados em *retries* de CI/CD.
5. **Segurança:** proibido armazenar senhas, tokens, Authorization: Bearer ou credenciais de produção em texto plano no banco, em campos Markdown, em logs ou na exportação JSON.
6. **Portabilidade:** exportação/backup estruturado em JSON gerenciado por escopo em [[Configurações]] (com mascaramento automático de referências sensíveis).
7. **Atalhos Globais da SPA:** botões **+ Cadastrar Caso de Teste** e **+ Registro de Daily** acessíveis no canto superior direito em qualquer rota.

---

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** sempre ler este arquivo + o Visao - Modulo.md correspondente + o arquivo do submódulo alvo antes de gerar migrations, entidades JPA, DTOs, endpoints REST, especificações OpenAPI, webhooks ou componentes React.s