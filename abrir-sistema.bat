@echo off
setlocal
cd /d "%~dp0"
echo Iniciando o Controle de Propostas Comerciais - Manucci Advogados...
echo.
echo Se esta for a primeira execucao, aguarde a instalacao das dependencias.
call npm install
if errorlevel 1 (
  echo Nao foi possivel instalar as dependencias. Verifique se o Node.js esta instalado.
  pause
  exit /b 1
)
start "Manucci Propostas" http://localhost:3000
call npm start
pause
