@echo off
setlocal
title Tripudium - Relancer les relais
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 goto :node
if exist "src\demarrage.cjs" goto :portable
if exist "..\src\demarrage.cjs" (
  cd ..
  goto :portable
)
if not exist "Tripudium-IA\src\demarrage.cjs" goto :missing
if not exist "Demarrer-Tripudium-Agents.cmd" goto :missing
node.exe "Tripudium-IA\src\demarrage.cjs" "%~dp0." --repair
goto :done
:portable
node.exe "src\demarrage.cjs" --repair
:done
if errorlevel 1 goto :failed
echo.
echo Dans Composition / Agent, clique sur Relancer les relais si besoin.
timeout /t 6 /nobreak >nul
exit /b 0
:node
echo Installe Node.js 22 ou plus recent puis rouvre ce fichier.
goto :failed
:missing
echo Ouvre ce fichier depuis le dossier Tripudium decompresse.
:failed
pause
exit /b 1
