@echo off
setlocal
title Tripudium - Connexion au depart du mix
cd /d "%~dp0"
if not exist "Tripudium-IA\index.html" goto :missing
if not exist "Demarrer-Tripudium-Agents.cmd" goto :missing
node.exe "Tripudium-IA\src\demarrage.cjs" "%~dp0." --open
if errorlevel 1 pause
exit /b
:missing
echo Place ce fichier a cote de Demarrer-Tripudium-Agents.cmd et du dossier Tripudium-IA.
pause
exit /b 1
