@echo off
rem Entwicklerportal auf diesem Windows-Rechner starten. Braucht Python 3.9 oder neuer (python.org).
rem Adresse hier anpassen (Name, Logo und Farbe stellst du im Portal ein):
set K9_NAME=Mein Projekt
set K9_PORT=8090
set K9_URL=http://localhost:%K9_PORT%
set K9_DATA=%~dp0data
cd /d "%~dp0.."
python server.py
pause
