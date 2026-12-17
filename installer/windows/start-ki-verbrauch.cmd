@echo off
rem Gildwerk - KI-Verbrauch: Tokens und Kontingente an die Statistik melden
rem Gildwerk - AI usage: report tokens and quotas to the statistics
rem Einstellungen / settings: %USERPROFILE%\.gildwerk\config.json  (python gildwerk_config.py einrichten)
setlocal
set "W=%~dp0werkzeuge"
if not exist "%W%\gildwerk_start.py" set "W=%~dp0..\..\tools"
set "PY=python"
where py >nul 2>nul && set "PY=py -3"
set PYTHONIOENCODING=utf-8
%PY% "%W%\gildwerk_start.py" ki-verbrauch %*
if errorlevel 1 pause
