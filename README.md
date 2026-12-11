# QAHelper

Gestão da rotina de testes: casos, módulos/submódulos, execuções, versões, atividades, bugs, anotações e relatórios.
Front (JS puro + Nginx), back (Node/Express) e PostgreSQL, tudo via Docker. Sem login.

## Rodar
    docker compose up --build

Acesse http://localhost:8080

## Atenção: schema mudou
Se você já subiu a versão anterior, recrie o banco:

    docker compose down -v && docker compose up --build

## Fluxo sugerido
1. Módulos: cadastre módulo (sigla PAG) e submódulo (sigla CRT)
2. Versões: cadastre a versão a testar
3. Casos de Teste: o ID é gerado sozinho (CT-PAG-CRT-001)
4. Execução de Testes: escolha versão, filtre por módulo/submódulo e registre OK/NOK/BLOQUEADO
5. Report de Bugs → Bug Validator → Relatórios

## Atualizando uma instalação existente
Basta `docker compose up --build`. As novas tabelas são criadas sozinhas na subida do backend e os dados atuais são mantidos.
**Não** use `down -v` (apaga o banco).
