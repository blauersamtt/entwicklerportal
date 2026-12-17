@echo off
rem Gildwerk auf diesem Windows-Rechner starten. Braucht Python 3.10 oder neuer (python.org).
rem Adresse hier anpassen (Name, Logo und Farbe stellst du im Portal ein):
set K9_NAME=Mein Projekt
set K9_PORT=8090
set K9_URL=http://localhost:%K9_PORT%
set K9_DATA=%~dp0data
rem Nur dieser Rechner (kein Zugriff aus dem Netz): die naechste Zeile ohne "rem" benutzen.
rem set K9_HOST=127.0.0.1
cd /d "%~dp0.."
python -c "import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)" 2>nul
if errorlevel 1 (
  echo Gildwerk braucht Python 3.10 oder neuer. Bitte von python.org installieren und "Add python.exe to PATH" ankreuzen.
  echo Gildwerk needs Python 3.10 or newer. Please install it from python.org and tick "Add python.exe to PATH".
  pause
  exit /b 1
)
python server.py
pause
