# Gildwerk-Werkzeuge installieren (Windows) / install the Gildwerk tools (Windows)
#
# Doppelklick auf install.cmd startet dieses Skript. Es
#   1. prueft Python (und sagt, wie man es installiert),
#   2. kopiert die Werkzeuge nach %USERPROFILE%\.gildwerk\werkzeuge,
#   3. fragt Adresse, Schluessel und Projekt ab und legt sie in %USERPROFILE%\.gildwerk\config.json ab (nie im Repo),
#   4. richtet auf Wunsch geplante Aufgaben ein (Runner, Bruecke, Testspieler, Memory, Gesamtbild beim Anmelden;
#      KI-Verbrauch stuendlich).
# Entfernen: uninstall.cmd
#
# Optionen: -Sprache de|en  -Profil NAME (zweites Projekt)  -Ziel ORDNER  -OhneEinrichten  -OhneAufgaben  -Probelauf  -Hilfe
# Ohne Fragen (Skripte): -Unbeaufsichtigt -Url ADRESSE [-Projekt KURZNAME] [-Name NAME] [-Werkzeuge runner,memory]
#   [-Aufgaben runner,memory]; den Schluessel vorher in die Umgebungsvariable GILDWERK_KEY legen (nie als Parameter).
[CmdletBinding()]
param(
    [ValidateSet('', 'de', 'en')][string]$Sprache = '',
    [string]$Profil = '',
    [string]$Ziel = '',
    [switch]$OhneEinrichten,
    [switch]$OhneAufgaben,
    [switch]$Probelauf,
    [switch]$Hilfe,
    [Alias('Unattended')][switch]$Unbeaufsichtigt,
    [string]$Url = '',
    [string]$Projekt = '',
    [string]$Name = '',
    [string]$Werkzeuge = '',
    [string]$Aufgaben = ''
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
function Warn([string]$de, [string]$en) { Write-Host ('  !!  ' + (T $de $en)) -ForegroundColor Yellow }
function Ask-YesNo([string]$de, [string]$en) {
    if ($Unbeaufsichtigt) { return $false }
    $a = Read-Host ((T $de $en) + (T ' (j/n)' ' (y/n)'))
    return ($a -match '^(j|y)')
}

if ($Hilfe) {
    Say @'
Gildwerk-Werkzeuge installieren.
  install.cmd                      normal installieren (fragt alles ab)
  install.cmd -Sprache en          auf Englisch
  install.cmd -Profil zweitesSpiel zweites Projekt mit eigenen Einstellungen
  install.cmd -OhneAufgaben        keine geplanten Aufgaben einrichten
  install.cmd -Probelauf           nur zeigen, was passieren wuerde (nichts wird veraendert)
  Ohne Fragen (Schluessel vorher in GILDWERK_KEY):
  install.cmd -Unbeaufsichtigt -Url https://portal.example.com -Werkzeuge runner,memory -Aufgaben runner
Entfernen: uninstall.cmd
'@ @'
Install the Gildwerk tools.
  install.cmd                      normal install (asks for everything)
  install.cmd -Sprache en          in English
  install.cmd -Profil secondGame   second project with its own settings
  install.cmd -OhneAufgaben        do not set up scheduled tasks
  install.cmd -Probelauf           only show what would happen (nothing is changed)
  Without questions (key in GILDWERK_KEY first):
  install.cmd -Unattended -Url https://portal.example.com -Werkzeuge runner,memory -Aufgaben runner
Remove: uninstall.cmd
'@
    exit 0
}

$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$base = Join-Path $env:USERPROFILE '.gildwerk'
if (-not $Ziel) { $Ziel = Join-Path $base 'werkzeuge' }
$profArgs = @()
if ($Profil) { $profArgs = @('--profil', $Profil) }
$suffix = ''
if ($Profil) { $suffix = " ($Profil)" }

Write-Host ''
Say '=== Gildwerk-Werkzeuge: Installation ===' '=== Gildwerk tools: installation ==='
if ($Probelauf) { Warn 'Probelauf: es wird nichts veraendert.' 'Dry run: nothing will be changed.' }

# ---------------------------------------------------------------- 1. Python
Say '1. Python suchen ...' '1. Looking for Python ...'
$py = $null
$candidates = @(@('py', '-3'), @('python'), @('python3'))
foreach ($c in $candidates) {
    $exe = $c[0]
    if (-not (Get-Command $exe -ErrorAction SilentlyContinue)) { continue }
    $pre = @()
    if ($c.Count -gt 1) { $pre = $c[1..($c.Count - 1)] }
    try {
        $out = & $exe @pre -c "import sys; print(sys.version_info >= (3, 9)); print(sys.executable); print(sys.version.split()[0])" 2>$null
    } catch { continue }
    if ($out -and $out.Count -ge 3 -and $out[0] -eq 'True') {
        $py = $out[1].Trim()
        Ok ("Python " + $out[2] + " gefunden: " + $py) ("Python " + $out[2] + " found: " + $py)
        break
    }
}
if (-not $py) {
    Warn 'Python 3.9 oder neuer wurde nicht gefunden.' 'Python 3.9 or newer was not found.'
    Say @'
So installierst du Python:
  - Einfach: Eingabeaufforderung oeffnen und eingeben:  winget install Python.Python.3.12
  - Oder: https://www.python.org/downloads/ -> «Download Python» -> beim Installieren
    unbedingt «Add python.exe to PATH» ankreuzen.
Danach dieses Fenster schliessen und install.cmd noch einmal starten.
'@ @'
How to install Python:
  - Easy: open a command prompt and type:  winget install Python.Python.3.12
  - Or: https://www.python.org/downloads/ -> «Download Python» -> while installing
    be sure to tick «Add python.exe to PATH».
Then close this window and start install.cmd again.
'@
    exit 1
}
$pyw = Join-Path (Split-Path -Parent $py) 'pythonw.exe'
if (-not (Test-Path -LiteralPath $pyw)) { $pyw = $py }

# ---------------------------------------------------------------- 2. Dateien kopieren
Say '2. Werkzeuge kopieren ...' '2. Copying the tools ...'
$src = Join-Path $here 'werkzeuge'
if (-not (Test-Path -LiteralPath (Join-Path $src 'gildwerk.py'))) { $src = Join-Path $here '..\..\tools' }
if (-not (Test-Path -LiteralPath (Join-Path $src 'gildwerk.py'))) {
    Warn 'Die Werkzeuge (gildwerk.py ...) liegen nicht neben dem Installer. Bitte das ganze Paket entpacken.' 'The tools (gildwerk.py ...) are not next to the installer. Please unpack the whole package.'
    exit 1
}
$src = (Resolve-Path -LiteralPath $src).Path
$files = @(Get-ChildItem -LiteralPath $src -Filter 'gildwerk*.py' -File)
$starts = @(Get-ChildItem -LiteralPath $here -Filter 'start-*.cmd' -File)
$extra = @(Get-ChildItem -LiteralPath $here -File | Where-Object { $_.Name -in @('uninstall.ps1', 'uninstall.cmd') })
if ($Probelauf) {
    Say ("  wuerde " + $files.Count + " Werkzeuge nach " + $Ziel + " kopieren") ("  would copy " + $files.Count + " tools to " + $Ziel)
    Say ("  wuerde " + ($starts.Count + $extra.Count) + " Startdateien nach " + $base + " kopieren") ("  would copy " + ($starts.Count + $extra.Count) + " start files to " + $base)
} else {
    New-Item -ItemType Directory -Force -Path $Ziel | Out-Null
    foreach ($f in $files) { Copy-Item -LiteralPath $f.FullName -Destination $Ziel -Force }
    foreach ($f in ($starts + $extra)) { Copy-Item -LiteralPath $f.FullName -Destination $base -Force }
    Ok ("" + $files.Count + " Werkzeuge in " + $Ziel) ("" + $files.Count + " tools in " + $Ziel)
}
$cfgTool = Join-Path $Ziel 'gildwerk_config.py'
$startTool = Join-Path $Ziel 'gildwerk_start.py'
if ($Probelauf) { $cfgTool = Join-Path $src 'gildwerk_config.py'; $startTool = Join-Path $src 'gildwerk_start.py' }

# ---------------------------------------------------------------- 3. Einstellungen
Say '3. Verbindung zum Portal einrichten ...' '3. Setting up the connection to the portal ...'
if ($OhneEinrichten -or $Probelauf) {
    Say '  uebersprungen' '  skipped'
} else {
    Say '  Den Schluessel bekommst du im Portal unter «Anbindung» -> «Schluessel fuer Agenten erzeugen».' '  You get the key in the portal under «Connection» -> «Create key for agents».'
    Say '  Jeder Entwickler nimmt seinen eigenen Schluessel.' '  Every developer uses their own key.'
    $einArgs = @()
    if ($Unbeaufsichtigt) {
        if (-not $Url -and -not $env:GILDWERK_URL) { Warn 'Ohne Fragen braucht es -Url (oder GILDWERK_URL).' 'Without questions -Url (or GILDWERK_URL) is needed.'; exit 1 }
        if (-not $env:GILDWERK_KEY) { Warn 'Ohne Fragen braucht es den Schluessel in der Umgebungsvariable GILDWERK_KEY.' 'Without questions the key is needed in the environment variable GILDWERK_KEY.'; exit 1 }
        $einArgs += '--ja'
    }
    if ($Url) { $einArgs += @('--url', $Url) }
    if ($Projekt) { $einArgs += @('--project', $Projekt) }
    if ($Name) { $einArgs += @('--name', $Name) }
    if ($Werkzeuge) { $einArgs += @('--werkzeuge', $Werkzeuge) }
    & $py $cfgTool --lang $Sprache @profArgs einrichten @einArgs
    if ($LASTEXITCODE -ne 0) { Warn 'Einrichten fehlgeschlagen (siehe oben).' 'Setup failed (see above).'; exit 1 }
    & $py $cfgTool --lang $Sprache @profArgs pruefen
    if ($LASTEXITCODE -ne 0) { Warn 'Verbindungstest fehlgeschlagen: Adresse und Schluessel pruefen, dann install.cmd noch einmal.' 'Connection test failed: check address and key, then run install.cmd again.' }
}

# ---------------------------------------------------------------- 4. Geplante Aufgaben
Say '4. Automatisch starten (Aufgabenplanung) ...' '4. Start automatically (Task Scheduler) ...'
$configured = @()
try {
    $code = "import sys; sys.path.insert(0, sys.argv[1]); import gildwerk_config as g; print(' '.join((g.load().get('werkzeuge') or {}).keys()))"
    $env:GILDWERK_PROFILE = $Profil
    $line = & $py -c $code (Split-Path -Parent $cfgTool)
    if ($line) { $configured = @($line.Trim().Split(' ') | Where-Object { $_ }) }
} catch { $configured = @() }
$services = @('runner', 'bruecke', 'testspieler', 'memory', 'gesamtbild', 'ki-verbrauch')
$made = @()
if ($OhneAufgaben) {
    Say '  uebersprungen' '  skipped'
} elseif (-not $configured) {
    Say '  Keine Werkzeuge eingerichtet; spaeter mit install.cmd oder den start-*.cmd Dateien.' '  No tools set up; later with install.cmd or the start-*.cmd files.'
} else {
    foreach ($tool in $services) {
        if ($configured -notcontains $tool) { continue }
        $task = "Gildwerk $tool$suffix"
        $when = T 'beim Anmelden' 'at logon'
        if ($tool -eq 'ki-verbrauch') { $when = T 'stuendlich' 'hourly' }
        if ($Unbeaufsichtigt) {
            if (($Aufgaben -split ',' | ForEach-Object { $_.Trim() }) -notcontains $tool) { continue }
        } elseif (-not (Ask-YesNo ("  «$tool» automatisch starten ($when)?") ("  Start «$tool» automatically ($when)?"))) { continue }
        $targs = @("`"$startTool`"", $tool, '--protokoll', 'auto') + $profArgs
        if ($tool -ne 'ki-verbrauch') { $targs += '--waechter' }
        if ($Probelauf) { Say ("  wuerde Aufgabe «$task» anlegen: $pyw " + ($targs -join ' ')) ("  would create task «$task»: $pyw " + ($targs -join ' ')); continue }
        try {
            $action = New-ScheduledTaskAction -Execute $pyw -Argument ($targs -join ' ') -WorkingDirectory $Ziel
            if ($tool -eq 'ki-verbrauch') {
                $trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(2) -RepetitionInterval (New-TimeSpan -Hours 1)
            } else {
                $trigger = New-ScheduledTaskTrigger -AtLogOn -User "$env:USERDOMAIN\$env:USERNAME"
            }
            $settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable `
                -ExecutionTimeLimit ([TimeSpan]::Zero) -MultipleInstances IgnoreNew
            $principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
            Register-ScheduledTask -TaskName $task -TaskPath '\Gildwerk\' -Action $action -Trigger $trigger -Settings $settings -Principal $principal `
                -Description (T 'Gildwerk-Werkzeug, eingerichtet von install.ps1' 'Gildwerk tool, set up by install.ps1') -Force | Out-Null
            if ($tool -ne 'ki-verbrauch') { Start-ScheduledTask -TaskPath '\Gildwerk\' -TaskName $task }
            $made += $task
            Ok "Aufgabe «$task» angelegt" "Task «$task» created"
        } catch {
            Warn ("Aufgabe «$task» nicht angelegt: " + $_.Exception.Message) ("Task «$task» not created: " + $_.Exception.Message)
        }
    }
}

# ---------------------------------------------------------------- Fertig
Write-Host ''
Say '=== Fertig ===' '=== Done ==='
Say @"
So siehst du, dass es laeuft:
  - Verbindung:      $base\start-pruefen.cmd  (zeigt je Werkzeug OK oder was fehlt)
  - Von Hand starten: Doppelklick auf $base\start-runner.cmd (usw.)
  - Automatisch:     Aufgabenplanung -> Ordner «Gildwerk» -> Status «Wird ausgefuehrt»
  - Protokolle:      $base\logs\<werkzeug>.log
  - Im Portal:       Seite «Agenten» bzw. «Auftraege» zeigt deinen Namen als Bearbeiter.
Entfernen: $base\uninstall.cmd
"@ @"
How to see that it runs:
  - Connection:      $base\start-pruefen.cmd  (shows OK per tool or what is missing)
  - Start by hand:   double-click $base\start-runner.cmd (etc.)
  - Automatically:   Task Scheduler -> folder «Gildwerk» -> status «Running»
  - Logs:            $base\logs\<tool>.log
  - In the portal:   page «Agents» or «Jobs» shows your name as worker.
Remove: $base\uninstall.cmd
"@
exit 0
