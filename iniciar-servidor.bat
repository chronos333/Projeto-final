@echo off
title Finance - Servidor Completo (Porta 3000)

cd /d "%~dp0"

echo ==================================================
echo   FINANCE - INICIANDO SERVIDOR NA PORTA 3000
echo ==================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERRO] Node.js nao encontrado nesta maquina!
    echo Por favor, instale o Node.js 18 ou superior em: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERRO] npm nao encontrado nesta maquina!
    echo Reinstale o Node.js em: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [1/3] Pasta node_modules nao encontrada. Instalando dependencias...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERRO] Falha ao instalar dependencias.
        pause
        exit /b 1
    )
) else (
    echo [1/3] Dependencias encontradas.
)

echo [2/3] Compilando frontend (npm run build)...
call npm run build
if %errorlevel% neq 0 (
    echo [ERRO] Falha ao compilar o projeto.
    pause
    exit /b 1
)

for /f "delims=" %%i in ('powershell -NoProfile -Command "(Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' } | Select-Object -First 1 -ExpandProperty IPAddress)"') do set "LOCAL_IP=%%i"
if "%LOCAL_IP%"=="" set "LOCAL_IP=127.0.0.1"

echo [3/3] Iniciando servidor completo (Frontend + API + PostgreSQL) na porta 3000...
echo Acesse na rede pelo seu IP: http://%LOCAL_IP%:3000
echo Para encerrar o servidor, feche esta janela ou pressione Ctrl+C.
echo.

start "" cmd /c "timeout /t 3 /nobreak >nul && start http://%LOCAL_IP%:3000"

call npm run server
if %errorlevel% neq 0 (
    echo.
    echo [ERRO] O servidor foi encerrado com erro.
    pause
)
