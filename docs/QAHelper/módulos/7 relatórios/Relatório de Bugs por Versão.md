---
tipo: submodulo
sistema: QA Helper
modulo: Relatórios
submodulo: Relatório de Bugs por Versão
aliases:
  - Bugs por Versão
  - Mapeamento de Bugs por Versão
  - Relatório Bugs por Versão
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - relatorios
  - bugs
---

# Relatório de Bugs por Versão

## Visão do Submódulo
- **Módulo pai:** [[Visao - Relatorios]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulos irmãos:** [[Relatório de Execução de Testes]], [[Relatório de Liberação de Versão]]
- **Integra com:** [[Versões]], [[Sistemas]], [[Ambientes]], [[Listagem & Kanban de Bugs]], [[Termo de Reporte Bug]], [[Termo de Validação Bug]], [[APIs do Sistema]], [[Configurações]]

## Objetivo
Mapear e comparar as **últimas versões** de cada sistema com todos os bugs reportados em cada release, quebrando os volumes por **tipo/camada (`WEB`, `API`, `MOBILE`)**, severidade e status de validação para apoiar análises de estabilidade e decisões de *go/no-go*.

## Campos & Modelo de Leitura (Agregação)
| Campo | Origem | Tipo | Regra / Observação |
| :--- | :--- | :--- | :--- |
| `sistema_id` | [[Sistemas]] | FK | Filtro obrigatório ou visão por produto |
| `versao_id` | [[Versões]] | FK | Exibe por padrão as últimas versões ordenadas por data/release |
| `ambiente_id` | [[Ambientes]] | FK | Filtro opcional (`HMG`, `SANDBOX`, `PRD`) |
| `tipo_bug` | [[Termo de Reporte Bug]] | Enum | **`WEB`**, **`API`**, **`MOBILE`** |
| `severidade` | [[Termo de Reporte Bug]] | Enum | `CRITICA`, `ALTA`, `MEDIA`, `BAIXA` |
| `status_bug` | [[Listagem & Kanban de Bugs]] | Enum | `ABERTO`, `EM_CORRECAO`, `AGUARDANDO_RETESTE`, `VALIDADO`, `FECHADO`, `REABERTO` |
| `codigo_bug` | [[Termo de Reporte Bug]] | String | Ex.: `BUG-042` (link direto para o termo/detalhe) |
| `api_id` | [[APIs do Sistema]] | FK | Opcional: exibido quando `tipo_bug = API` |
| `parecer_reteste` | [[Termo de Validação Bug]] | Enum | Último parecer (`APROVADA`, `REPROVADA`, `BLOQUEADA`) |
| `atualizado_em` | Termos / Bugs | Timestamp | Última atualização do registro |

## Regras de Negócio & Validações
- **Somente leitura agregada:** o relatório não duplica cadastro; consome diretamente os registros de [[Termo de Reporte Bug]], [[Termo de Validação Bug]] e [[Listagem & Kanban de Bugs]].
- **Recorte padrão ("Últimas Versões"):** ordenar por `data_release` / `id` decrescente e exibir por padrão as **últimas N versões** (ex.: últimas 5 ou 10), com seletor para expandir o histórico completo.
- **Quebra obrigatória por tipo (`WEB`, `API`, `MOBILE`):**
  - Totais por versão: `Total de Bugs`, `WEB`, `API`, `MOBILE`, `Abertos/Reabertos` e `Validados/Fechados`.
  - Gráfico/tabela comparativa permitindo visualizar rapidamente qual camada concentrou mais defeitos em cada release.
- **Padronização de `tipo_bug`:** garantir que [[Termo de Reporte Bug]] exija ou preencha o campo `tipo_bug` (`WEB`, `API`, `MOBILE`) para não deixar registros sem classificação no relatório.
- **Exportação:** permitir copiar resumo em Markdown (`Copiar`), exportar em **`.md` / `.pdf`** e incluir na exportação JSON do escopo `relatorios` em [[Configurações]] (sem tokens ou credenciais).
- **UI:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges distintos por tipo (`WEB` `#2563EB`, `API` `#8B5CF6`, `MOBILE` `#14B8A6`) e status (`#E11D48` aberto/reaberto, `#10B981` validado/fechado).

## Fluxos Principais
1. **Visão geral das últimas versões:** selecionar sistema → visualizar tabela/gráfico comparando as últimas versões com contagem total e quebra `WEB` / `API` / `MOBILE`.
2. **Detalhamento por versão:** clicar em uma versão para listar os bugs reportados nela, filtrando por `tipo_bug` (`WEB`, `API`, `MOBILE`), severidade e status.
3. **Exportar / Compartilhar:** clicar em **`Copiar`**, **`Exportar .md`** ou **`Exportar PDF`** para anexar à revisão de release ou daily.

## Critérios de Aceite
- [ ] Exibe as últimas versões do sistema com contagem total e quebra por **`WEB`**, **`API`** e **`MOBILE`**.
- [ ] Permite filtrar por sistema, versão, ambiente, `tipo_bug`, severidade e status.
- [ ] Clicar em um bug abre ou referencia diretamente o [[Termo de Reporte Bug]] / [[Termo de Validação Bug]] correspondente.
- [ ] Quando `tipo_bug = API`, exibe o endpoint vinculado de [[APIs do Sistema]] (se existir).
- [ ] Exportação `.md`, `.pdf` e botão **`Copiar`** preservam os totais e filtros aplicados.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Relatorios]] + [[Termo de Reporte Bug]] + [[Termo de Validação Bug]] + [[Listagem & Kanban de Bugs]] + [[Versões]] antes de criar query agregada, DTO, endpoint ou tela.