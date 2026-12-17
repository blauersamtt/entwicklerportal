@echo off
rem Gildwerk - Memory-Abgleich: Gedaechtnis-Dateien der Agenten mit dem Portal abgleichen
rem Gildwerk - Memory sync: sync the agents' memory files with the portal
rem Einstellungen / settings: %USERPROFILE%\.gildwerk\config.json  (python gildwerk_config.py einrichten)
setlocal
set "W=%~dp0werkzeuge"
if not exist "%W%\gildwerk_start.py" set "W=%~dp0..\..\tools"
set "PY=python"
where py >nul 2>nul && set "PY=py -3"
set PYTHONIOENCODING=utf-8
%PY% "%W%\gildwerk_start.py" memory %*
if errorlevel 1 pause
