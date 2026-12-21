---
tipo: submodulo
sistema: QA Helper
modulo: Configurações e Cadastros
submodulo: Dispositivos
aliases:
  - Dispositivo
  - Cadastro de Dispositivos
  - Devices
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - cadastros
  - dispositivos
---

# Dispositivos (Cadastro de Dispositivos)

## Visão do Submódulo
- **Módulo pai:** [[Visao - Extras]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Cadastros irmãos:** [[Sistemas]], [[Ambientes]], [[Versões]], [[Membros do Time]], [[Configurações]]
- **Consumo operacional:** [[Execução de Testes]], [[Termo de Reporte Bug]], [[Evidências & Logs vinculados]]
- **Fora do escopo (referenciar lá):** [[Integração via API]]

## Objetivo
Cadastrar os alvos físicos e virtuais usados em testes de interface — priorizando **Mobile** (físicos e AVDs/emuladores) e, opcionalmente, **Web** (perfis de navegador/viewport) — para registrar exatamente onde cada execução ou bug foi observado.

## Campos & Modelo de Dados
| Campo | Tipo | Obrigatório | Regra / Observação |
| :--- | :--- | :--- | :--- |
| `id` | UUID / Long | Sim | Identificador único |
| `nome` | String | Sim | Ex.: `Galaxy M55`, `Pixel 8 API 35`, `Chrome 1366x768` |
| `tipo` | Enum | Sim | `MOBILE_FISICO`, `EMULADOR_AVD`, `WEB_BROWSER` |
| `plataforma` | Enum | Sim | `ANDROID`, `IOS`, `WINDOWS`, `MACOS`, `LINUX` |
| `versao_so` | String | Não | Ex.: `Android 15`, `iOS 18` ou versão do navegador |
| `identificador` | String | Não | Serial, UDID, nome do AVD ou perfil de viewport (sem dados sensíveis) |
| `observacoes_md` | Markdown | Não | Fonte da verdade em Markdown (renderizar HTML sanitizado) |
| `ativo` | Boolean | Sim | Controla disponibilidade em novos cadastros e execuções |

## Regras de Negócio & Validações
- **Sem API neste módulo:** endpoints, versões de contrato e autenticação ficam em [[Integração via API]].
- **Unicidade:** evitar duplicidade de `nome` ativo para o mesmo `tipo` e `plataforma`.
- **Integridade e exportação:** dispositivos já vinculados a [[Execução de Testes]] devem ser inativados (`ativo = false`), nunca excluídos fisicamente, preservando o histórico e a exportação JSON em [[Configurações]].
- **UI & Markdown:** manter superfícies do tema escuro (`#1A1A1A`, `#454443`, `#2B2A29`), ação primária (`#2563EB`) e badges de status (`#10B981` ativo / `#E11D48` inativo ou alerta).

## Fluxos Principais
1. **Cadastrar dispositivo:** escolher `tipo` (`MOBILE_FISICO`, `EMULADOR_AVD` ou `WEB_BROWSER`), plataforma, versão do SO e identificador → salvar.
2. **Filtrar/editar:** buscar por tipo, plataforma ou status e atualizar observações em Markdown.
3. **Inativar:** alterar `ativo` para `false` exibindo aviso quando houver execuções ou bugs associados.

## Critérios de Aceite
- [ ] Listagem exibe nome, tipo, plataforma, versão do SO e status de ativação.
- [ ] Validação impede duplicidade de dispositivo ativo com mesmo nome, tipo e plataforma.
- [ ] `observacoes_md` preserva Markdown na edição e renderiza HTML sanitizado na visualização.
- [ ] Dispositivos inativos permanecem filtráveis no histórico e incluídos na exportação JSON.

## Escopo para IA (Claude / EmergentAI)
- **Contexto mínimo:** ler este arquivo + [[Visao - Extras]] antes de gerar migration, DTO, endpoint ou tela de Dispositivos.