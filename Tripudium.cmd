@echo off
setlocal
title Tripudium - Sorties video
where py.exe >nul 2>nul
if errorlevel 1 (
  python.exe -I -X utf8 "%~dp0bridge\launch.py" %*
) else (
  py.exe -3.12 -I -X utf8 "%~dp0bridge\launch.py" %*
)
if errorlevel 1 (
  echo.
  echo Tripudium requiert Python 3.12 x64 pour Windows.
  echo https://www.python.org/downloads/windows/
  pause
  exit /b 1
)
endlocal
