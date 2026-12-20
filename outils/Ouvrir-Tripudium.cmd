@echo off
setlocal
title Tripudium - Connexion au depart du mix
cd /d "%~dp0"
if not exist "src\demarrage.cjs" cd ..
if not exist "src\demarrage.cjs" goto :missing
node.exe "src\demarrage.cjs" --open
if errorlevel 1 pause
exit /b
:missing
echo Ouvre ce fichier depuis le dossier Tripudium decompresse.
pause
exit /b 1
