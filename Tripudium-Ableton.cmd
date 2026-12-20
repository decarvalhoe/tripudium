@echo off
setlocal
cd /d "%~dp0"
node -e "process.exit(+process.versions.node.split('.')[0] >= 22 ? 0 : 1)" 2>nul
if errorlevel 1 (
  echo Installe Node.js 22 ou plus recent pour le studio local.
  pause
  exit /b 1
)
echo Garde cette fenetre ouverte. Arrete les pistes dans Tripudium avant de quitter.
node outils\direct-live.cjs --ouvrir --agents
if errorlevel 1 pause
