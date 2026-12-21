---
tipo: submodulo
sistema: QA Helper
modulo: Configurações e Cadastros
submodulo: Templates
aliases:
  - Template
  - Modelos
  - Gerenciador de Templates
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - cadastros
  - templates
  - markdown
---

# Templates (Gerenciador de Templates Markdown)

## Visão do Submódulo
- **Módulo pai:** [[Visao - Extras]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Cadastros irmãos:** [[Sistemas]], [[Ambientes]], [[Versões]], [[Dispositivos]], [[Membros do Time]], [[Configurações]]
- **Consumo operacional:** [[Visao - Documentos]], [[Proposta de nova Feature]], [[Termo de Liberação Feature]], [[Termo de Reporte Bug]], [[Termo de Validação Bug]], [[Relatório de Execução de Testes]], [[Relatório de Liberação de Versão]]

## Objetivo
Cadastrar, versionar e reutilizar modelos de documentos e relatórios em **Markdown** (com placeholders/variáveis), evitando reescrita manual e garantindo padronização nos artefatos gerados em [[Visao - Documentos]] e [[Visao - Relatorios]].

## Campos & Modelo de Dados
| Campo | Tipo | Obrigatório | Regra / Observação |
| :--- | :--- | :--- | :--- |
| `id` | UUID / Long | Sim | Identificador único |
| `nome` | String | Sim | Ex.: `Termo de Liberação Padrão`, `Reporte Bug API` |
| `categoria` | Enum | Sim | `CASOS_DE_TESTE`, `REPORTE_BUG`, `VALIDACAO_BUG`, `LIBERACAO_FEATURE`, `PROPOSTA_FEATURE`, `RELATORIO_EXECUCAO`, `RELATORIO_RELEASE` |
| `sistema_id` | FK | Não | Opcional para templates globais; restringe escopo quando preenchido |
| `conteudo_md` | Markdown | Sim | Fonte da verdade do modelo, com variáveis (ex.: `{{versao}}`, `{{sistema}}`) |
| `versao_template` | String | Sim | Controle simples de revisão (ex.: `v1.0`, `v1.1`) |
| `padrao` | Boolean | Sim | Define se é o modelo sugerido por padrão para a categoria |
| `ativo` | Boolean | Sim | Controla exibição na seleção de novos documentos |

## Regras de Negócio & Validações
- **Padrão por escopo:** permitir apenas um template `padrao = true` ativo por `categoria` e `sistema_id` (ou global).
- **Variáveis e Markdown:** preservar `conteudo_md` na edição e validar variáveis desconhecidas/não fechadas antes de aplicar o template; renderizar HTML sanitizado na prévia.
- **Integridade e exportação:** templates já utilizados em documentos ou relatórios históricos devem ser inativados (`ativo = false`) ou versionados, nunca excluídos fisicamente, preservando a exportação JSON em [[Configurações]].
- **UI & Markdown:** aplicar os tokens escuros (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges de status (`#10B981` ativo / `#E11D48` inativo ou erro de sintaxe).

## Fluxos Principais
1. **Criar template:** escolher categoria e escopo (`global` ou sistema) → escrever `conteudo_md` com variáveis → visualizar prévia sanitizada → salvar.
2. **Duplicar / versionar:** clonar um modelo existente para criar nova revisão sem quebrar documentos antigos.
3. **Inativar:** alterar `ativo` para `false` mantendo o template disponível na exportação JSON e em registros históricos.

## Critérios de Aceite
- [ ] Listagem exibe nome, categoria, escopo (`Global` ou sistema), versão, flag de padrão e status.
- [ ] Prévia exibe o Markdown convertido em HTML sanitizado e destaca variáveis disponíveis.
- [ ] Apenas um template padrão fica ativo por categoria dentro do mesmo escopo.
- [ ] Templates inativos continuam incluídos na exportação JSON em [[Configurações]].

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Extras]] + [[Configurações]] antes de criar migration, DTO, parser de variáveis ou tela de Templates.