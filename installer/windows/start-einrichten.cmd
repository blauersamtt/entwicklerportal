@echo off
rem Gildwerk - Einstellungen aendern (Adresse, Schluessel, Werkzeuge)
rem Gildwerk - change settings (address, key, tools)
rem Einstellungen / settings: %USERPROFILE%\.gildwerk\config.json  (python gildwerk_config.py einrichten)
setlocal
set "W=%~dp0werkzeuge"
if not exist "%W%\gildwerk_start.py" set "W=%~dp0..\..\tools"
set "PY=python"
where py >nul 2>nul && set "PY=py -3"
set PYTHONIOENCODING=utf-8
%PY% "%W%\gildwerk_config.py" einrichten %*
pause
