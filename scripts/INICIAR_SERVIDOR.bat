@echo off
echo ========================================
echo   ALÔ CENTRAL - Iniciando Servidor
echo ========================================
echo.
echo Verificando dependencias...
if not exist "node_modules" (
    echo Instalando dependencias...
    call npm install
)
echo.
echo Iniciando servidor de desenvolvimento...
echo.
echo Aguarde alguns segundos...
echo O navegador abrira automaticamente em http://localhost:3000
echo.
echo Para parar o servidor, pressione Ctrl+C
echo.
call npm run dev
pause

