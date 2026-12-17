@echo off
rem Gildwerk - Werkzeuge installieren / install the tools
rem Startet install.ps1 nur fuer diesen Aufruf ohne Skript-Sperre (die Einstellung von Windows bleibt unveraendert).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1" %*
pause
