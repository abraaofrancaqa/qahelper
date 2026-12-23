@echo off
setlocal EnableDelayedExpansion

REM Garante que o script rode na pasta onde o .bat esta salvo
cd /d "%~dp0"

REM Ajuste os nomes dos servicos conforme o seu docker-compose.yml
set "SVC_FRONT=front"
set "SVC_BACK=back"
set "SVC_DB=db"

cls
:MENU
set "OP="
set "NOME_OP="
echo.
echo ==========================================
echo        GERENCIADOR DO PROJETO (DOCKER)
echo ==========================================
echo 1 - Buildar todo o projeto
echo 2 - Buildar Front
echo 3 - Buildar Back
echo 4 - Buildar Banco
echo 5 - Derrubar containers do projeto
echo 0 - Sair
echo ==========================================
set /p "OP=Escolha uma opcao: "

if not defined OP goto INVALIDO
if "%OP%"=="1" goto BUILD_ALL
if "%OP%"=="2" goto BUILD_FRONT
if "%OP%"=="3" goto BUILD_BACK
if "%OP%"=="4" goto BUILD_DB
if "%OP%"=="5" goto DOWN_ALL
if "%OP%"=="0" goto FIM

:INVALIDO
echo.
echo [AVISO] Opcao invalida. Digite um numero de 0 a 5.
goto MENU

:BUILD_ALL
set "NOME_OP=Buildar todo o projeto"
echo.
echo [1/5] Executando: %NOME_OP%...
cmd /c docker compose up -d --build
goto RESULTADO

:BUILD_FRONT
set "NOME_OP=Buildar Front (%SVC_FRONT%)"
echo.
echo [2/5] Executando: %NOME_OP%...
cmd /c docker compose up -d --build %SVC_FRONT%
goto RESULTADO

:BUILD_BACK
set "NOME_OP=Buildar Back (%SVC_BACK%)"
echo.
echo [3/5] Executando: %NOME_OP%...
cmd /c docker compose up -d --build %SVC_BACK%
goto RESULTADO

:BUILD_DB
set "NOME_OP=Buildar Banco (%SVC_DB%)"
echo.
echo [4/5] Executando: %NOME_OP%...
cmd /c docker compose up -d --build %SVC_DB%
goto RESULTADO

:DOWN_ALL
set "NOME_OP=Derrubar containers do projeto"
echo.
echo [5/5] Executando: %NOME_OP%...
cmd /c docker compose down
goto RESULTADO

:RESULTADO
set "RC=%errorlevel%"
echo.
echo ------------------------------------------
if not "%RC%"=="0" (
    echo [ERRO] "%NOME_OP%" falhou ^(codigo %RC%^).
) else (
    cls
    echo [OK] Operacao "%NOME_OP%" executada com sucesso!
)
echo ------------------------------------------
goto MENU

:FIM
endlocal
exit /b 0