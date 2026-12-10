@echo off
chcp 65001 >nul
title Finance - Mini Servidor Local

REM Garante que o script execute na pasta do projeto, em qualquer máquina
cd /d "%~dp0"

echo ==================================================
echo   FINANCE - INICIANDO MINI SERVIDOR LOCAL
echo ==================================================
echo.

REM Verifica se o Node.js está instalado
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERRO] Node.js nao encontrado nesta maquina!
    echo Por favor, instale o Node.js 18 ou superior em: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

REM Verifica se o npm está instalado
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERRO] npm nao encontrado nesta maquina!
    echo Reinstale o Node.js em: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

REM Instala as dependências automaticamente se node_modules não existir
if not exist "node_modules" (
    echo [1/2] Pasta node_modules nao encontrada. Instalando dependencias...
    echo Isso pode levar alguns segundos na primeira execucao.
    echo.
    call npm install
    if %errorlevel% neq 0 (
        echo.
        echo [ERRO] Falha ao instalar dependencias.
        pause
        exit /b 1
    )
    echo.
) else (
    echo [1/2] Dependencias encontradas.
)

echo [2/2] Iniciando servidor local na porta 3000...
echo O navegador sera aberto automaticamente em http://localhost:3000
echo Para encerrar o servidor, feche esta janela ou pressione Ctrl+C.
echo.

REM Abre o navegador após 3 segundos em paralelo enquanto o servidor sobe
start "" cmd /c "timeout /t 3 /nobreak >nul && start http://localhost:3000"

REM Inicia o servidor Vite
call npm run dev
if %errorlevel% neq 0 (
    echo.
    echo [ERRO] O servidor foi encerrado com erro.
    pause
)
