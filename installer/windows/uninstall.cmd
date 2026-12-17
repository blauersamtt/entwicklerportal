@echo off
rem Gildwerk - Werkzeuge entfernen / remove the tools
rem Startet uninstall.ps1 nur fuer diesen Aufruf ohne Skript-Sperre (die Einstellung von Windows bleibt unveraendert).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0uninstall.ps1" %*
pause
