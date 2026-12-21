---
tipo: submodulo
sistema: QA Helper
modulo: Integrações e Automação
submodulo: APIs do Sistema
aliases:
  - Catálogo de APIs
  - Endpoints
  - API Catalog
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - integracoes
  - api-catalog
---

# APIs do Sistema

## Visão do Submódulo
- **Módulo pai:** [[Visao - Integracoes]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Submódulo irmão:** [[Integração via API]]
- **Integra com:** [[Sistemas]], [[Ambientes]], [[Módulos e Submódulos]], [[Casos de Testes]], [[Coleção de Payloads & Cenários Sandbox]], [[Termo de Reporte Bug]], [[Configurações]]

## Objetivo
Manter o catálogo estruturado de endpoints REST/APIs do sistema sob teste (método, rota, autenticação esperada, status codes, contrato e notas), servindo de base para **[[Casos de Testes]]**, **[[Coleção de Payloads & Cenários Sandbox]]** e **[[Termo de Reporte Bug]]**.

## Campos & Modelo de Dados
| Campo                    | Tipo          | Obrigatório | Regra / Observação                                               |
| :----------------------- | :------------ | :---------- | :--------------------------------------------------------------- |
| `id`                     | UUID / Long   | Sim         | Identificador único                                              |
| `sistema_id`             | FK            | Sim         | Vínculo com [[Sistemas]]                                         |
| `modulo_id`              | FK            | Não         | Opcional: vínculo com [[Módulos e Submódulos]]                   |
| `ambiente_id`            | FK            | Não         | Opcional: base URL de referência em [[Ambientes]]                |
| `nome`                   | String        | Sim         | Ex.: `Criar Usuário`, `Gerar Cobrança Pix`                       |
| `metodo_http`            | Enum          | Sim         | `GET`, `POST`, `PUT`, `PATCH`, `DELETE`                          |
| `rota`                   | String        | Sim         | Ex.: `/usuario/api/v1/usuarios`                                  |
| `tipo_autenticacao`      | Enum          | Sim         | `NENHUMA`, `BEARER_TOKEN`, `API_KEY`, `BASIC`, `OAUTH2`          |
| `status_codes_esperados` | String / JSON | Não         | Ex.: `200, 201, 400, 401, 404`                                   |
| `documentacao_md`        | Markdown      | Não         | Regras, headers, códigos de erro e observações (HTML sanitizado) |
| `ativo`                  | Boolean       | Sim         | Controla exibição em novos vínculos                              |

## Regras de Negócio & Validações
- **Sem segredos em texto plano:** `tipo_autenticacao` documenta apenas o *tipo* de autenticação; tokens, senhas ou `Authorization: Bearer` reais nunca devem ser salvos no catálogo.
- **Unicidade lógica:** evitar cadastrar duas rotas ativas idênticas (`sistema_id` + `metodo_http` + `rota`).
- **Rastreabilidade:** alterações ou inativação de uma API não removem vínculos históricos em [[Casos de Testes]], [[Coleção de Payloads & Cenários Sandbox]] ou [[Termo de Reporte Bug]].
- **Exportação JSON:** incluída no escopo de `integracoes` em [[Configurações]].
- **UI & Markdown:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges distintos por método HTTP (`GET` `#10B981`, `POST` `#2563EB`, `PUT`/`PATCH` `#8B5CF6`, `DELETE` `#E11D48`).

## Fluxos Principais
1. **Catalogar endpoint:** selecionar sistema, método, rota, módulo (opcional) e tipo de autenticação → documentar regras em Markdown → salvar.
2. **Vincular payloads e cenários:** associar exemplos em [[Coleção de Payloads & Cenários Sandbox]].
3. **Referenciar em testes e bugs:** selecionar a API em [[Casos de Testes]] (tipo `API`) ou em [[Termo de Reporte Bug]] quando o defeito ocorrer em um endpoint.

## Critérios de Aceite
- [ ] Listagem permite filtrar por sistema, módulo, método HTTP, autenticação e busca por rota/nome.
- [ ] Não permite salvar tokens ou credenciais reais nos campos descritivos.
- [ ] `documentacao_md` preserva Markdown na edição e exibe prévia HTML sanitizada.
- [ ] APIs cadastradas ficam disponíveis para vínculo em [[Coleção de Payloads & Cenários Sandbox]], [[Casos de Testes