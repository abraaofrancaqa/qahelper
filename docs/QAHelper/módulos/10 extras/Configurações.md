---
tipo: submodulo
sistema: QA Helper
modulo: Configurações e Cadastros
submodulo: Configurações
aliases:
  - Configuração
  - Configurações Gerais
  - Backup e Exportação JSON
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - cadastros
  - configuracoes
  - export-json
---

# Configurações (Configurações Gerais & Exportação JSON)

## Visão do Submódulo
- **Módulo pai:** [[Visao - Extras]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Cadastros irmãos:** [[Sistemas]], [[Ambientes]], [[Versões]], [[Dispositivos]], [[Membros do Time]]
- **Consumo operacional:** [[00-QA-Helper-Visao-Geral]], [[Visao - Integracoes]], [[Visao - Testes]], [[Visao - Bugs]], [[Visao - Documentos]], [[Visao - Relatorios]]

## Objetivo
Centralizar preferências globais da aplicação, parâmetros de editor/renderização Markdown e a rotina de **exportação/backup de dados do banco em JSON** (por feature/módulo ou snapshot completo), garantindo portabilidade, auditoria e segurança.

## Campos & Modelo de Dados
| Campo | Tipo | Obrigatório | Regra / Observação |
| :--- | :--- | :--- | :--- |
| `id` | UUID / Long | Sim | Identificador único |
| `chave` | String | Sim | Ex.: `editor_markdown_strict`, `export_schema_version` |
| `escopo` | Enum | Sim | `GLOBAL`, `SISTEMA`, `EXPORTACAO` |
| `sistema_id` | FK | Não | Opcional quando `escopo = GLOBAL` |
| `valor_json` | JSON | Sim | Parâmetros tipados da configuração |
| `observacoes_md` | Markdown | Não | Fonte da verdade em Markdown (renderizar HTML sanitizado) |
| `atualizado_em` | Timestamp | Sim | Data/hora da última alteração |

## Feature: Exportação / Backup de Dados (JSON)
- **Granularidade:** exportar uma ou mais features/módulos específicos (`testes`, `bugs`, `atividades`, `anotacoes`, `documentos`, `relatorios`, `massa_de_dados`, `integracoes`, `cadastros_base`) ou gerar um **snapshot completo**.
- **Metadados obrigatórios:** `schemaVersion`, `exportedAt` (ISO-8601), `appVersion`, `scope` e IDs de referência (UUIDs/chaves) para manter relacionamentos.
- **Preservação de Markdown:** incluir `conteudo_md` como fonte da verdade (e `conteudo_html` opcional quando útil para migração).
- **Segurança:** omitir ou mascarar tokens, senhas, hashes e credenciais sensíveis antes de serializar.
- **Importação / Restore (futuro ou validação):** validar `schemaVersion` e ordem de dependências antes de aplicar mudanças.

## Regras de Negócio & Validações
- **Segurança na serialização:** bloquear exportação de segredos em texto plano; avisar o usuário se algum campo sensível foi mascarado.
- **Integridade:** alterações em parâmetros críticos de exportação ou sanitização devem registrar auditoria básica (`atualizado_em` e responsável quando aplicável).
- **UI & Markdown:** aplicar os tokens escuros (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges de status (`#10B981` ativo / `#E11D48` alerta ou falha).

## Fluxos Principais
1. **Ajustar preferência:** localizar parâmetro → alterar valor → salvar com confirmação.
2. **Exportar por feature:** selecionar módulos desejados → conferir aviso de mascaramento → baixar arquivo `.json`.
3. **Exportar snapshot completo:** acionar exportação total → gerar `.json` com metadados e contagens por entidade.

## Critérios de Aceite
- [ ] Tela separa preferências gerais da seção de Exportação / Backup em JSON.
- [ ] Exportação por feature e snapshot completo geram JSON válido com `schemaVersion` e `exportedAt`.
- [ ] Campos em Markdown mantêm `conteudo_md` íntegro e sanitizam HTML na prévia.
- [ ] Nenhum token, senha ou chave secreta aparece no JSON exportado.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Extras]] antes de implementar endpoints de export/import, DTOs de backup ou telas de Configurações.