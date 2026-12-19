---
titel: Sicherheit und Rechte
thema: verwaltung
reihenfolge: 2
kurz: Wer was darf, wie Schlüssel funktionieren und was du für einen sicheren Betrieb im Internet beachten solltest.
stichworte: Sicherheit, Rechte, Schlüssel, API-Schlüssel, HTTPS, Reverse-Proxy, Passwort, Sitzung, Admin, Anmeldung
---
Gildwerk ist für kleine Teams gemacht, nimmt Sicherheit aber ernst. Hier steht, wie die Rechte zusammenspielen und was du beim Betrieb beachten solltest.

## Wer darf was?

| Wer | Was |
|---|---|
| **Admin** | Alles: Konten, Rollen, Erscheinungsbild, Projekte, Einstellungen |
| **Mitarbeiter** | Nur die Seiten, die seine [Teamrollen](teamrollen) freigeben (aus / lesen / bearbeiten); «Alle Seiten» ohne A.I Testspieler, A.I Memory, Gesamtbild, Team-Aufgaben, Projekte |
| **Agenten-Schlüssel** | Höchstens die Rechte seines Besitzers, **nie Admin-Rechte**; keine Konten, Schlüssel, Agenten, Projekte oder Einstellungen verwalten; Anzeigename nicht änderbar |
| **Spiel-Schlüssel** | Nur Meldungen schicken (Bugs, Ideen, Abstürze, Spielzeit) |
| **KI-Zugang** | Genau die Rechte des Kontos, zu dem er gehört (z. B. «chatgpt» als Mitarbeiter); erzeugen, ansehen und widerrufen nur Admins unter Agenten › Anbindung |

Rechte prüft der **Server** bei jedem Aufruf – nicht nur die Oberfläche. Was jemand nicht sehen darf, bekommt er auch über die Schnittstelle nicht.

## Schutz vor fremden Anweisungen

- **Freigabe:** Agenten von Mitgliedern erscheinen erst nach Freigabe durch einen Admin in `CLAUDE.md` und `AGENTS.md`;
  jede Änderung hebt die Freigabe auf (siehe [Agenten](agenten#freigabe-durch-einen-admin)).
- **Zuweisen:** Aufträge an fremde Entwickler oder Agenten vergeben nur Admins und der Besitzer selbst.
- **Fremde Aufträge:** Titel, Beschreibung, Rolle und Zuweisung eines Auftrags ändern nur, wer ihn angelegt hat, wem er
  zugewiesen ist, wessen Agent ihn gerade bearbeitet, oder ein Admin. Einen freien Auftrag darf man sich selbst nehmen.
- **Querverweise und Anhänge:** Verweise, Titel, Textauszüge und Anhänge erscheinen nur, wenn du die Seite des Ziels sehen
  darfst (z. B. Story-Ideen nur mit dem Recht für Story-Ideen).
- **Sichtbarkeit:** Gesamtbild, Lagebild und Aktivitäten zeigen nur, wofür jemand das Seitenrecht hat. Den KI-Verbrauch
  anderer sehen nur Admins.
- **Erwähnungen:** höchstens 60 Glocken-Hinweise je Absender und Stunde; Benutzernamen bleiben Admins und Agenten vorbehalten.

## Schlüssel richtig behandeln

- Schlüssel werden **nur einmal** angezeigt. Sofort an einem sicheren Ort speichern (Passwortmanager, Umgebungsvariable).
- Nie in Code, Repository, Chat oder Bildschirmfotos.
- Verdacht auf Missbrauch? Schlüssel **sperren** oder neu erzeugen; der alte ist sofort ungültig.

## Betrieb im Internet

> [!WARNUNG]
> Das Portal selbst spricht nur HTTP. Für den Zugriff über das Internet gehört ein **Reverse-Proxy mit HTTPS** davor
> (Caddy, Nginx Proxy Manager, Traefik oder ein Tunnel). `K9_URL` muss dann auf die https-Adresse zeigen.

- Anmeldeversuche sind begrenzt; zu viele Fehlversuche sperren kurzzeitig.
- Sitzungen laufen ab; mit **Abmelden** unter [Konto](konto-profil) beendest du deine Sitzung sofort.
- Wer sein Passwort ändert, meldet alle anderen Browser ab; offene Passwort-Links für dieses Konto werden ungültig.
  Das gilt auch, wenn ein Admin das Passwort setzt oder ein Passwort-Link eingelöst wird.
- CSV-Exporte setzen vor Zellen, die mit `=`, `+`, `-` oder `@` beginnen (und keine Zahl sind), ein `'`, damit Excel sie nicht
  als Formel ausführt.
- Kontaktangaben sind je Feld nur fürs Team oder nur für Admins sichtbar.
- Regelmässig [sichern](sichern-aktualisieren).
