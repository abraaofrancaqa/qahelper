---
tipo: submodulo
sistema: QA Helper
modulo: Documentos
submodulo: Termo de Reporte Bug
aliases:
  - Termo de Report de Bug
  - Reporte de Bug
  - Gerador de Reporte de Bug
status: em-desenvolvimento
tags:
  - qa-helper
  - submodulo
  - documentos
  - bug
  - gerador-texto
---

# Termo de Reporte Bug

## Visão do Submódulo
- **Módulo pai:** [[Visao - Documentos]]
- **Referência global:** [[00-QA-Helper-Visao-Geral]]
- **Documentos irmãos:** [[Proposta de nova Feature]], [[Termo de Liberação Feature]], [[Termo de Validação Bug]]
- **Origem / Integração:** [[Casos de Testes]], [[Ambientes]], [[Versões]], [[Dispositivos]], [[Evidências & Logs vinculados]]

## Objetivo
Gerar um texto padronizado de reporte de bug usando um **modelo fixo embutido no sistema** (sem depender de cadastro em `Templates`), com botão **`Copiar`** para enviar o conteúdo direto para a área de transferência.

## Campos & Modelo de Dados
| Campo                | Tipo        | Obrigatório | Regra / Observação                                                                 |
| :------------------- | :---------- | :---------- | :--------------------------------------------------------------------------------- |
| `id`                 | UUID / Long | Sim         | Identificador único                                                                |
| `versao_id`          | FK          | Sim         | Versão ativa selecionada em [[Versões]]                                            |
| `ambiente_id`        | FK          | Sim         | Ambiente selecionado em [[Ambientes]]                                              |
| `dispositivo_id`     | FK          | Sim         | Dispositivo cadastrado em [[Dispositivos]] (exibe os dados/números do dispositivo) |
| `caso_teste_id`      | FK          | Não         | Caso de teste selecionado em [[Casos de Testes]]                                   |
| `steps_md`           | Markdown    | Sim         | Passos numerados para reprodução                                                   |
| `resultado_esperado` | String / MD | Sim         | Comportamento esperado informado                                                   |
| `resultado_obtido`   | String / MD | Sim         | Comportamento obtido informado                                                     |
| `observacoes_md`     | Markdown    | Não         | Informações complementares                                                         |
| `conteudo_gerado`    | Texto / MD  | Sim         | Texto final pronto para cópia                                                      |
| `criado_em`          | Timestamp   | Sim         | Data/hora da geração                                                               |

## Modelo Fixo (Gerado no Sistema)

```text
Steps:
1. 
2. 
3. 

Resultado Esperado:
- {resultado_esperado}

Resultado Obtido:
- {resultado_obtido}

Ao realizar o caso de teste:
- {caso_teste_selecionado}

No ambiente:
- {ambiente_selecionado}

Com o seguinte dispositivo:
- {dispositivo_selecionado}

Versão:
- {versao_ativa_selecionada}

Observações:
- {observacoes}
````

## Regras de Negócio & Validações

- **Modelo pronto:** não depende de aba ou cadastro de `Templates` — o formato acima fica fixo no código da aplicação.
- **Cópia rápida:** botão **`Copiar`** copia `conteudo_gerado` diretamente para a área de transferência do sistema com feedback visual (`Copiado!`).
- **Segurança:** não incluir senhas, tokens ou segredos em texto plano nas observações ou steps.
- **Exportação JSON:** incluída no escopo de `documentos` em [[Configurações]].s    

## Fluxos Principais

1. **Gerar reporte:** selecionar versão ativa, ambiente, dispositivo e caso de teste → preencher steps, resultado esperado, resultado obtido e observações → pré-visualizar texto final.
2. **Copiar:** clicar em **`Copiar`** para enviar o termo pronto para a área de transferência (Jira, chat, card ou comentário).
3. **Salvar histórico (opcional):** persistir o termo vinculado ao bug ou como registro avulso    

## Critérios de Aceite
- [ ] Selects puxam corretamente [[Versões]] ativas, [[Ambientes]], [[Dispositivos]] e [[Casos de Testes]].
- [ ] Prévia em tela reflete exatamente o modelo fixo definido.
- [ ] Botão **`Copiar`** copia todo o conteúdo formatado para a área de transferência.

## Escopo para IA (Claude / EmergentAI)

- **Contexto mínimo:** ler este arquivo + [[Dispositivos]] + [[Versões]] + [[Ambientes]] + [[Casos de Testes]] antes de gerar DTO, endpoint ou tela.