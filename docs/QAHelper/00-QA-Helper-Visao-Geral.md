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

# QA Helper — Visão Geral da Arquitetura

## Objetivo do Sistema
Plataforma web (SPA) para gestão completa do ciclo de vida de QA: estruturação de testes, ciclos manuais e automatizados, rastreamento e reteste de bugs, documentação formal padronizada, registros de daily, massa de dados e relatórios consolidados.

## Stack & Padrões Técnicos
- **Frontend:** SPA em React, TypeScript e Tailwind CSS (tema escuro: `#1A1A1A`, `#454443`, `#2B2A29`; ação primária `#2563EB`; badges semânticos `#10B981`, `#E11D48`, `#14B8A6`, `#8B5CF6`).
- **Backend:** Java 21, Spring Boot 3, Spring Security, Hibernate e Flyway (`ddl-auto=validate`).
- **Banco de Dados:** PostgreSQL com IDs `UUID` / `Long` e constraints transacionais para códigos sequenciais.
- **Execução:** Docker Compose (porta `2711`) com volumes persistentes.
- **Persistência textual:** campos ricos armazenados em **Markdown** (`conteudo_md` / `descricao_md` / `detalhes_md`) e renderizados como **HTML sanitizado**.

## Mapa de Módulos (Grafo do Cofre)

### 01 — Início
- [[Visao - Inicio]]
- [[Dashboard]]

### 02 — Testes
- [[Visao - Testes]]
- [[Módulos e Submódulos]]
- [[Casos de Testes]]
- [[Ciclos de Testes]]
- [[Execução de Testes]]
- [[Checklists & Suites de Regressão]]

### 03 — Bugs
- [[Visao - Bugs]]
- [[Listagem & Kanban de Bugs]]
- [[Evidências & Logs vinculados]]

### 04 — Atividades
- [[Visao - Atividades]]
- [[Minhas Atividades]]
- [[Pontos de atenção]]

### 05 — Anotações
- [[Visao - anotacoes]]
- [[Registros de Daily]]
- [[Anotações Avulsas]]

### 06 — Documentos (modelos fixos)
- [[Visao - Documentos]] 
- [[Proposta de nova Feature]]
- [[Termo de Liberação Feature]]
- [[Termo de Reporte Bug]]
- [[Termo de Validação Bug]]

### 07 — Relatórios
- [[Visao - Relatorios]]
- [[Relatório de Execução de Testes]]
- [[Relatório de Liberação de Versão]]

### 08 — Massa de Dados
- [[Visao - Massa de Dados]]
- [[Usuários e Credenciais por Ambiente]]
- [[Coleção de Payloads & Cenários Sandbox]]

### 09 — Integrações e Automação
- [[Visao - Integracoes]]
- [[Integração via API]]
- [[APIs do Sistema]]

### 10 — Extras (Cadastros & Configurações)
- [[Visao - Extras]]
- [[Sistemas]]
- [[Ambientes]]
- [[Versões]]
- [[Membros do Time]]
- [[Dispositivos]]
- [[Configurações]]

## Regras Arquiteturais Globais
1. **Identificação de Casos de Teste:** geração transacional e imutável no padrão **`CT-<MOD>-<SBM>-NNN`** (ex.: `CT-USR-LGN-001`), incrementando por `(sistema_id, modulo_id, submodulo_id)`.
2. **Sem aba `Templates`:** documentos e termos (como [[Termo de Reporte Bug]] e [[Termo de Validação Bug]]) usam **modelos fixos embutidos** no sistema, com botão **`Copiar`** direto para a área de transferência.
3. **Registros de Daily:** textarea pré-preenchida com membros ativos em ordem de `id` (`- Nome (Função) - `), botões de vínculo rápido (`Atividades` e `Pontos de atenção`) e histórico em blocos aninhados (`YYYY` → `MM - Nome` → `DD-MM-YYYY`).
4. **Ciclos de Testes & Automação:** disparo via [[Integração via API]] com chave de idempotência (`external_run_id`) para evitar ciclos duplicados em retries de CI/CD.
5. **Segurança:** proibido armazenar senhas, tokens, `Authorization: Bearer` ou credenciais de produção em texto plano no banco, em campos Markdown, em logs ou na exportação JSON.
6. **Portabilidade:** exportação/backup estruturado em JSON gerenciado por escopo em [[Configurações]] (com mascaramento automático de referências sensíveis).
7. **Atalhos Globais da SPA:** botões **+ Cadastrar Caso de Teste** e **+ Registro de Daily** acessíveis no canto superior direito em qualquer rota.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** sempre ler este arquivo + o `Visao - <Modulo>.md` correspondente + o arquivo do submódulo alvo antes de gerar migrations Flyway, DTOs, endpoints REST, webhooks ou componentes React