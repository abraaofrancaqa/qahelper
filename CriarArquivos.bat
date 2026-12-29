
@echo off
setlocal EnableExtensions
title QA Helper - Criador de Arquivos

:CRIAR
cls
echo ==================================================
echo                  QA HELPER
echo              CRIADOR DE ARQUIVOS
echo ==================================================
echo.
echo Informe o caminho completo do arquivo.
echo.
echo Exemplo:
echo backend/src/main/java/com/qahelper/atividades/pontosatencao/StatusPontoAtencao.java
echo.
echo Digite 0 para sair.
echo.
echo ==================================================

set "CAMINHO="
set /p "CAMINHO=Caminho do arquivo: "

if not defined CAMINHO goto CRIAR
if "%CAMINHO%"=="0" goto SAIR

REM Identifica o diretorio
for %%F in ("%CAMINHO%") do set "DIRETORIO=%%~dpF"

REM Remove barra invertida final
if "%DIRETORIO:~-1%"=="\" set "DIRETORIO=%DIRETORIO:~0,-1%"

REM Cria diretorios automaticamente
if not exist "%DIRETORIO%" (
    mkdir "%DIRETORIO%" 2>nul
)

if not exist "%DIRETORIO%" (
    echo.
    echo ERRO: Nao foi possivel criar o diretorio!
    timeout /t 2 >nul
    goto CRIAR
)

REM Verifica se o arquivo existe
if exist "%CAMINHO%" (
    echo.
    echo Arquivo existente encontrado!
    echo Abrindo no VSCode...
    goto ABRIR
)

REM Cria novo arquivo
type nul > "%CAMINHO%"

if not exist "%CAMINHO%" (
    echo.
    echo ERRO: Nao foi possivel criar o arquivo!
    timeout /t 2 >nul
    goto CRIAR
)

echo.
echo Arquivo criado com sucesso!
echo Abrindo no VSCode...

:ABRIR
REM Executa VSCode em processo separado
start "" code -r "%CAMINHO%"

REM Aguarda brevemente
timeout /t 1 >nul

REM Retorna para criar ou abrir outro arquivo
goto CRIAR


:SAIR
cls
echo ==================================================
echo          QA HELPER - ENCERRANDO
echo ==================================================
echo.
echo Obrigado por utilizar!
timeout /t 1 >nul
exit /b
