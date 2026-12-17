@echo off
rem Gildwerk - A.I Testspieler-Abholer: spielt freigegebene Testauftraege
rem Gildwerk - AI test player pickup: plays released test jobs
rem Einstellungen / settings: %USERPROFILE%\.gildwerk\config.json  (python gildwerk_config.py einrichten)
setlocal
set "W=%~dp0werkzeuge"
if not exist "%W%\gildwerk_start.py" set "W=%~dp0..\..\tools"
set "PY=python"
where py >nul 2>nul && set "PY=py -3"
set PYTHONIOENCODING=utf-8
%PY% "%W%\gildwerk_start.py" testspieler %*
if errorlevel 1 pause
