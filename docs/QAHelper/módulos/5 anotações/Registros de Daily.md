---
tipo: submodulo
sistema: QA Helper
modulo: Anotações
submodulo: Registros de Daily
aliases:
  - Daily
  - Ata de Daily
  - Registros de Daily
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - anotacoes
  - daily
  - bugs
---

# Registros de Daily

## Visão do Submódulo
- **Módulo pai:** [[Visao - Anotacoes]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos irmãos:** [[Anotações Avulsas]]
- **Integra com:** [[Minhas Atividades]], [[Pontos de atenção]], [[Listagem & Kanban de Bugs]], [[Termo de Reporte Bug]], [[Membros do Time]], [[Sistemas]], [[Versões]], [[Configurações]]

## Objetivo
Registrar os acompanhamentos diários da equipe de QA com pré-preenchimento automático dos membros ativos, inserção rápida de entregas e riscos, criação imediata de pontos de atenção críticos, **seleção lateral dos últimos bugs reportados via [[Termo de Reporte Bug]] para o bloco de pontos de report**, cópia para área de transferência e histórico navegável em blocos **`ANO → MÊS → DIA`**.

## Campos & Modelo de Dados
| Campo                 | Tipo         | Obrigatório | Regra / Observação                                                             |
| :-------------------- | :----------- | :---------- | :----------------------------------------------------------------------------- |
| `id`                  | UUID / Long  | Sim         | Identificador único                                                            |
| `data_referencia`     | Date         | Sim         | Data da daily (chave para agrupamento `YYYY` / `MM` / `DD-MM-YYYY`)            |
| `sistema_id`          | FK           | Não         | Vínculo opcional com [[Sistemas]]                                              |
| `versao_id`           | FK           | Não         | Vínculo opcional com [[Versões]]                                               |
| `conteudo_md`         | Markdown     | Sim         | Texto principal da daily (pré-preenchido com membros ativos)                   |
| `atividades_ids`      | Array / Join | Não         | Atividades concluídas inseridas via botão **`Atividades`**                     |
| `pontos_atencao_ids`  | Array / Join | Não         | Riscos/bloqueios inseridos ou criados rapidamente na daily                     |
| `bugs_reportados_ids` | Array / Join | Não         | IDs/códigos dos últimos bugs selecionados a partir de [[Termo de Reporte Bug]] |
| `atualizado_em`       | Timestamp    | Sim         | Última alteração                                                               |

## Regras de Negócio & Validações
- **Pré-preenchimento de time:** ao abrir um novo registro via atalho global **`+ Registro de Daily`** ou na tela, o editor inicia com os membros ativos de [[Membros do Time]] ordenados por `id` no formato `- Nome (Função) - `.
- **Seletores rápidos:**
  - Botão **`Atividades`** consulta [[Minhas Atividades]] (`status = FINALIZADA`, ordenadas por `data_conclusao` decrescente) e insere os itens selecionados no texto.
  - Botão **`Pontos de atenção`** consulta [[Pontos de atenção]] (`status` em `ABERTO` / `EM_TRATAMENTO`, ordenados por severidade) e insere os itens selecionados no texto.
- **Painel lateral de Bugs (via [[Termo de Reporte Bug]]):**
  - O modal/editor de **Registros de Daily** exibe uma coluna/barra lateral dedicada aos **últimos bugs registrados por meio de [[Termo de Reporte Bug]]**, filtrável por sistema, versão e camada (`WEB`, `API`, `MOBILE`).
  - Cada card exibe código, título, severidade, versão e atalho de seleção.
  - Ao selecionar um ou mais bugs na lateral, o sistema vincula em `bugs_reportados_ids` e injeta/atualiza automaticamente os itens na seção **Pontos de report** do `conteudo_md` (preservando edições manuais já feitas e evitando duplicidade do mesmo código na daily).
- **Criação rápida de Ponto de Atenção (Prioridade Máxima):**
  - Botão **`+ Ponto de Atenção`** abre um modal enxuto sem sair da daily (título, detalhes em Markdown e responsável/sistema/versão opcionais).
  - Salva o registro em [[Pontos de atenção]] com **`severidade = CRITICA`** e **`status = ABERTO`**.
  - Permite opção marcada por padrão para **gerar atividade correspondente em [[Minhas Atividades]]** com **`prioridade = CRITICA`** e **`status = A_FAZER`** (vinculada via `origem_atividade_id`).
  - Insere automaticamente o item criado no `conteudo_md` e no array `pontos_atencao_ids` da daily em edição.
- **Árvore de histórico:** agrupar registros por `ANO` (`YYYY`) → `MÊS` (`MM - Nome`) → `DIA` (`DD-MM-YYYY`).
- **Cópia rápida:** botão **`Copiar`** envia o conteúdo formatado da daily (incluindo os **Pontos de report**) para a área de transferência.
- **Exportação JSON:** incluída no escopo `anotacoes` em [[Configurações]].

## Critérios de Aceite
- [ ] Novo registro pré-preenche membros ativos ordenados por `id`.
- [ ] Botões **`Atividades`** e **`Pontos de atenção`** inserem os itens selecionados sem apagar o que já foi digitado.
- [ ] Painel lateral do modal de Daily lista os últimos bugs de [[Termo de Reporte Bug]] e, ao selecionar, eles aparecem em **Pontos de report** sem duplicar nem apagar o restante do texto.
- [ ] Botão **`+ Ponto de Atenção`** cria um item `CRITICA` / `ABERTO` em [[Pontos de atenção]], gera a atividade `CRITICA` em [[Minhas Atividades]] (quando marcado) e já insere na daily atual.
- [ ] Histórico renderiza na hierarquia `ANO → MÊS → DIA`.
- [ ] Botão **`Copiar`** copia o texto completo com feedback visual.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Anotacoes]] + [[Minhas Atividades]] + [[Pontos de atenção]] + [[Termo de Reporte Bug]] + [[Membros do Time]].