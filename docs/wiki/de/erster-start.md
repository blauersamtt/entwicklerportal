---
titel: Erster Start und Einrichtungs-Assistent
thema: start
reihenfolge: 5
kurz: Admin-Konto anlegen, dann führt der Portal-Assistent durch Aussehen, Adresse, Konto, erstes Projekt und Team.
stichworte: Portal-Assistent, Gildwerk einrichten, K9_HOST, Einrichtung, Assistent, Admin, Einrichtungscode, erster Start, ERSTER-ADMIN.txt, Passwort vergessen
---
Beim allerersten Start gibt es noch kein Konto. Gildwerk zeigt dann einen **Einrichtungscode** und einen **Einrichtungslink**.
Damit wirst du der erste Admin.

![Der Einrichtungs-Assistent beim ersten Start](bild:einrichtung)

## Schritt für Schritt

1. **Link öffnen:** Den Einrichtungslink aus dem Startfenster, dem Docker-Protokoll oder der Datei `ERSTER-ADMIN.txt` im Datenordner im Browser öffnen.
   Alternativ die Adresse des Portals öffnen und den Code eintippen.
2. **Admin-Konto anlegen:** Benutzername, Anzeigename, dein **Land** und ein gutes Passwort wählen. Das Land bestimmt die
   Währung des Projekts und in der du Beträge siehst (siehe [Ausgaben und Budget](ausgaben-budget)).
3. **Erscheinungsbild:** Name des Portals, Untertitel, Logo und Akzentfarbe festlegen. Alles lässt sich später unter
   [Erscheinungsbild](erscheinungsbild) ändern.
4. **Fertig:** Danach öffnet sich der **Portal-Assistent**.

## Portal-Assistent «Gildwerk einrichten» {#portal-assistent}

![Der Portal-Assistent, Schritt «Portal»](bild:portal-assistent)

Nach dem ersten Admin führt der Assistent in sechs Schritten durch das ganze Portal. Admins sehen ihn, bis sie ihn
abschliessen oder **Assistent überspringen**; der Stand gilt für das ganze Portal und liegt auf dem Server. Andere Konten
sehen ihn nie. Wieder öffnen: auf der Seite [Team](team) oben mit **Einrichtungs-Assistent** oder über die Adresse `#/einrichten`.
Hat ein Portal schon mehrere Konten (z. B. nach dem Umstieg eines bestehenden Portals), gilt der Assistent als erledigt
und erscheint nicht mehr von selbst.

1. **Sprache und Aussehen**: Deutsch oder Englisch, hell oder dunkel (gilt für dich), Akzentfarbe (gilt für alle).
2. **Portal**: Name, Untertitel und Logo. Dazu die **öffentliche Adresse** (`K9_URL`, steht in Einladungen und Werkzeug-Befehlen),
   ob das Portal **nur auf diesem Rechner** oder **im Netz** erreichbar ist (umschaltbar, gilt nach dem Neustart) und ob der
   **Mailversand** bereit ist.
3. **Dein Konto**: Vorname, Nachname, Anzeigename und Kontakt.
4. **Erstes Projekt**: Name, Engine und Genre; das Standardprojekt wird dabei umbenannt.
5. **Team und Rollen**: Standard-Rollen übernehmen oder ansehen ([Rollen & Rechte](teamrollen)) und gleich jemanden einladen.
6. **Abschluss**: Übersicht, dann **Weiter: Projekt einrichten** – das öffnet den [Einrichtungs-Assistenten des Projekts](einrichtungs-assistent).

> [!HINWEIS]
> Die Adresse stellst du nicht im Browser ein, sondern beim Start mit `K9_URL` (siehe
> [Installation](installation-lokal#einstellungen-beim-start)). Die Erreichbarkeit wählst du im Assistenten; ist `K9_HOST`
> gesetzt, hat es Vorrang. Ein neues Portal ist zuerst nur auf diesem Rechner erreichbar.

## Und danach?

- Unter [Team](team) deine Leute einladen.
- Unter [Projekte](projekte) das erste Projekt einrichten – der [Projekt-Assistent](einrichtungs-assistent) hilft dabei.
- Das [Spiel anbinden](spiel-anbinden), damit Bugs direkt aus dem Spiel kommen.

> [!HINWEIS]
> **Kein Admin mehr da oder Passwort vergessen?** Portal stoppen und neu starten. Gibt es keinen aktiven Admin, erscheint
> wieder ein Einrichtungscode im Protokoll und in `ERSTER-ADMIN.txt`.
