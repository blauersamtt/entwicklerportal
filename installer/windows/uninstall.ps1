# Gildwerk-Werkzeuge entfernen (Windows) / remove the Gildwerk tools (Windows)
#
# Entfernt die geplanten Aufgaben im Ordner «Gildwerk» der Aufgabenplanung, die kopierten Werkzeuge und Startdateien.
# Die Einstellungen (mit deinem Schluessel) und die Protokolle loescht es nur, wenn du zustimmst (oder mit -Alles).
# Optionen: -Sprache de|en  -Alles  -Probelauf  -Hilfe
[CmdletBinding()]
param(
    [ValidateSet('', 'de', 'en')][string]$Sprache = '',
    [switch]$Alles,
    [switch]$Probelauf,
    [switch]$Hilfe
)
$ErrorActionPreference = 'Stop'
# <gw-runde5:utf8> Ausgabe immer als UTF-8 (sonst erscheinen «» in umgeleiteter Ausgabe von Windows PowerShell 5.1 als Fragezeichen)
try { [Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false); $OutputEncoding = [Console]::OutputEncoding } catch { }
$env:PYTHONIOENCODING = 'utf-8'
if (-not $Sprache) {
    try { $Sprache = if ((Get-UICulture).TwoLetterISOLanguageName -eq 'de') { 'de' } else { 'en' } } catch { $Sprache = 'de' }
}
function T([string]$de, [string]$en) { if ($Sprache -eq 'en') { return $en } return $de }
function Say([string]$de, [string]$en) { Write-Host (T $de $en) }
function Ok([string]$de, [string]$en) { Write-Host ('  OK  ' + (T $de $en)) -ForegroundColor Green }

if ($Hilfe) {
    Say 'uninstall.cmd [-Alles] [-Probelauf] [-Sprache en]: Aufgaben, Werkzeuge und (auf Wunsch) Einstellungen entfernen.' `
        'uninstall.cmd [-Alles] [-Probelauf] [-Sprache en]: remove tasks, tools and (on request) settings.'
    exit 0
}

$base = Join-Path $env:USERPROFILE '.gildwerk'
Say '=== Gildwerk-Werkzeuge entfernen ===' '=== Removing the Gildwerk tools ==='
if ($Probelauf) { Say 'Probelauf: es wird nichts veraendert.' 'Dry run: nothing will be changed.' }

# 1. Geplante Aufgaben
$tasks = @()
try { $tasks = @(Get-ScheduledTask -TaskPath '\Gildwerk\' -ErrorAction Stop) } catch { $tasks = @() }
foreach ($tk in $tasks) {
    if ($Probelauf) { Say ("  wuerde Aufgabe entfernen: " + $tk.TaskName) ("  would remove task: " + $tk.TaskName); continue }
    try { Stop-ScheduledTask -TaskPath '\Gildwerk\' -TaskName $tk.TaskName -ErrorAction SilentlyContinue } catch { }
    Unregister-ScheduledTask -TaskPath '\Gildwerk\' -TaskName $tk.TaskName -Confirm:$false
    Ok ("Aufgabe entfernt: " + $tk.TaskName) ("Task removed: " + $tk.TaskName)
}
if (-not $tasks) { Say '  keine geplanten Aufgaben' '  no scheduled tasks' }

# Laufende Werkzeuge beenden (nur die aus dem Gildwerk-Ordner)
$werk = Join-Path $base 'werkzeuge'
try {
    $procs = @(Get-CimInstance Win32_Process -Filter "Name = 'python.exe' OR Name = 'pythonw.exe'" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($werk) })
} catch { $procs = @() }
foreach ($p in $procs) {
    if ($Probelauf) { Say ("  wuerde Prozess beenden: " + $p.ProcessId) ("  would stop process: " + $p.ProcessId); continue }
    Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue
    Ok ("Prozess beendet: " + $p.ProcessId) ("Process stopped: " + $p.ProcessId)
}

# 2. Werkzeuge und Startdateien
$paths = @($werk) + @(Get-ChildItem -LiteralPath $base -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -like 'start-*.cmd' -or $_.Name -like 'uninstall.*' } | ForEach-Object { $_.FullName })
foreach ($p in $paths) {
    if (-not (Test-Path -LiteralPath $p)) { continue }
    if ($Probelauf) { Say ("  wuerde entfernen: " + $p) ("  would remove: " + $p); continue }
    Remove-Item -LiteralPath $p -Recurse -Force
    Ok ("entfernt: " + $p) ("removed: " + $p)
}

# 3. Einstellungen (Schluessel!) und Protokolle
$cfg = @(Get-ChildItem -LiteralPath $base -Filter 'config*.json' -File -ErrorAction SilentlyContinue)
$logs = Join-Path $base 'logs'
if ($cfg -or (Test-Path -LiteralPath $logs)) {
    $del = $Alles
    if (-not $del -and -not $Probelauf) {
        $a = Read-Host (T 'Einstellungen (mit Schluessel) und Protokolle auch loeschen? (j/n)' 'Also delete settings (with key) and logs? (y/n)')
        $del = ($a -match '^(j|y)')
    }
    if ($Probelauf) {
        Say ("  wuerde auf Wunsch loeschen: " + (($cfg | ForEach-Object { $_.FullName }) -join ', ') + " " + $logs) ("  would delete on request: " + (($cfg | ForEach-Object { $_.FullName }) -join ', ') + " " + $logs)
    } elseif ($del) {
        foreach ($c in $cfg) { Remove-Item -LiteralPath $c.FullName -Force; Ok ("entfernt: " + $c.FullName) ("removed: " + $c.FullName) }
        if (Test-Path -LiteralPath $logs) { Remove-Item -LiteralPath $logs -Recurse -Force; Ok ("entfernt: " + $logs) ("removed: " + $logs) }
        Say '  Tipp: den Schluessel im Portal unter Team -> KI-Zugaenge bzw. Anbindung zuruecknehmen.' '  Tip: revoke the key in the portal under Team -> AI access or Connection.'
    } else {
        Say ("  Einstellungen bleiben: " + $base) ("  Settings kept: " + $base)
    }
}
Say '=== Fertig ===' '=== Done ==='
exit 0
