@echo off
rem Gildwerk - Testrechner: einen Testlauf starten und live melden
rem Gildwerk - Test machine: start a test run and report it live
rem Einstellungen / settings: %USERPROFILE%\.gildwerk\config.json  (python gildwerk_config.py einrichten)
setlocal
set "W=%~dp0werkzeuge"
if not exist "%W%\gildwerk_start.py" set "W=%~dp0..\..\tools"
set "PY=python"
where py >nul 2>nul && set "PY=py -3"
set PYTHONIOENCODING=utf-8
%PY% "%W%\gildwerk_start.py" testrechner %*
if errorlevel 1 pause
