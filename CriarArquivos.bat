```bat
@echo off
setlocal EnableExtensions
title QA Helper - Criador de Arquivos

:MENU
cls
echo ==================================================
echo                  QA HELPER
echo              CRIADOR DE ARQUIVOS
echo ==================================================
echo.
echo [1] - Criar novo arquivo
echo [0] - Sair
echo.
echo ==================================================
set /p OPCAO=Selecione uma opcao: 

if "%OPCAO%"=="1" goto CRIAR
if "%OPCAO%"=="0" goto SAIR

echo.
echo Opcao invalida!
timeout /t 2 >nul
goto MENU


:CRIAR
cls
echo ==================================================
echo                 NOVO ARQUIVO
echo ==================================================
echo.
echo Informe o caminho completo, incluindo o nome
echo e a extensao do arquivo.
echo.
echo Exemplo:
echo backend/src/main/java/com/qahelper/atividades/pontosatencao/StatusPontoAtencao.java
echo.

set "CAMINHO="
set /p CAMINHO=Caminho do arquivo: 

if not defined CAMINHO (
    echo.
    echo Caminho nao informado!
    pause
    goto MENU
)

REM Identifica o diretorio do arquivo
for %%F in ("%CAMINHO%") do set "DIRETORIO=%%~dpF"

REM Remove a barra invertida final, se necessario
if "%DIRETORIO:~-1%"=="\" set "DIRETORIO=%DIRETORIO:~0,-1%"

REM Cria os diretorios necessarios
if not exist "%DIRETORIO%" (
    mkdir "%DIRETORIO%" 2>nul
)

if not exist "%DIRETORIO%" (
    echo.
    echo Erro ao criar o diretorio!
    pause
    goto MENU
)

REM Verifica se o arquivo ja existe
if exist "%CAMINHO%" (
    echo.
    echo O arquivo ja existe!
    echo Nenhum conteudo foi alterado.
    pause
    goto MENU
)

REM Cria o arquivo
type nul > "%CAMINHO%"

if not exist "%CAMINHO%" (
    echo.
    echo Erro ao criar o arquivo!
    pause
    goto MENU
)

echo.
echo ==================================================
echo              ARQUIVO CRIADO COM SUCESSO
echo ==================================================
echo.
echo Caminho: %CAMINHO%
echo.
echo Abrindo arquivo para edicao...

REM Abre no editor padrao
start "" "%CAMINHO%"

echo.
echo Arquivo aberto para edicao!
echo.
pause

goto MENU


:SAIR
cls
echo ==================================================
echo       QA HELPER - ENCERRANDO CRIADOR
echo ==================================================
echo.
echo Obrigado por utilizar!
echo.
timeout /t 2 >nul
exit
```