# Script PowerShell para iniciar o servidor
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  ALÔ CENTRAL - Iniciando Servidor" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se node_modules existe
if (-not (Test-Path "node_modules")) {
    Write-Host "Instalando dependências..." -ForegroundColor Yellow
    npm install
}

Write-Host ""
Write-Host "Iniciando servidor de desenvolvimento..." -ForegroundColor Green
Write-Host ""
Write-Host "Aguarde alguns segundos..." -ForegroundColor Yellow
Write-Host "O navegador abrirá automaticamente em http://localhost:3000" -ForegroundColor Yellow
Write-Host ""
Write-Host "Para parar o servidor, pressione Ctrl+C" -ForegroundColor Yellow
Write-Host ""

# Iniciar servidor
npm run dev

