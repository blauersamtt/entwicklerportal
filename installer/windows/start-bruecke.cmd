@echo off
rem Gildwerk - Storybauer-Bruecke: beantwortet Fragen im Storybauer mit deiner KI
rem Gildwerk - Story builder bridge: answers story builder questions with your AI
rem Einstellungen / settings: %USERPROFILE%\.gildwerk\config.json  (python gildwerk_config.py einrichten)
setlocal
set "W=%~dp0werkzeuge"
if not exist "%W%\gildwerk_start.py" set "W=%~dp0..\..\tools"
set "PY=python"
where py >nul 2>nul && set "PY=py -3"
set PYTHONIOENCODING=utf-8
%PY% "%W%\gildwerk_start.py" bruecke %*
if errorlevel 1 pause
