@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ========================================
echo   ALÔ CENTRAL - Iniciando Servidor
echo ========================================
echo.
echo Verificando dependências...
if not exist "node_modules" (
    echo Instalando dependências...
    call npm install
)
echo.
echo Iniciando servidor de desenvolvimento...
echo.
echo Aguarde alguns segundos...
echo O navegador abrirá automaticamente em http://localhost:3000
echo.
echo Para parar o servidor, pressione Ctrl+C
echo.
call npm run dev
pause

