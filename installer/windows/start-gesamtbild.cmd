@echo off
rem Gildwerk - Gesamtbild-Wache: erstellt das Lagebild, wenn es angefordert wird
rem Gildwerk - Overview watcher: creates the overview when requested
rem Einstellungen / settings: %USERPROFILE%\.gildwerk\config.json  (python gildwerk_config.py einrichten)
setlocal
set "W=%~dp0werkzeuge"
if not exist "%W%\gildwerk_start.py" set "W=%~dp0..\..\tools"
set "PY=python"
where py >nul 2>nul && set "PY=py -3"
set PYTHONIOENCODING=utf-8
%PY% "%W%\gildwerk_start.py" gesamtbild %*
if errorlevel 1 pause
