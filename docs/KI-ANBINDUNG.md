# KI-Assistenten anbinden (Claude, ChatGPT, Gemini und andere)

🇬🇧 English: [AI-CONNECTION.md](AI-CONNECTION.md)

Ein KI-Assistent kann im Portal mitarbeiten wie ein Teammitglied: Bugs und Ideen lesen, zusammenfassen, neue anlegen,
an Story und Weltdossier Änderungen vorschlagen, den Changelog nachführen. Er arbeitet dabei **als ein Konto des Portals**
und darf genau das, was dieses Konto darf.

Es gibt zwei Wege. Beide benutzen denselben API-Schlüssel.

| Weg | Adresse | Für |
|---|---|---|
| **MCP** (Model Context Protocol) | `https://DEIN-PORTAL/api/mcp` | Claude (Code, Desktop, claude.ai), Gemini CLI, ChatGPT-Connectoren, Cursor, VS Code und alle anderen MCP-fähigen Programme |
| **OpenAPI** (REST-Schnittstelle) | `https://DEIN-PORTAL/api/openapi.json` | Eigene GPTs in ChatGPT («Aktionen»), eigene Skripte, Automationen (n8n, Make, Zapier) |

## 1. Vorbereitung im Portal (einmalig, als Admin)

1. **Team → Konto anlegen:** ein eigenes Konto für die KI, z. B. Benutzername `claude` oder `chatgpt`.
   - Rolle **Mitarbeiter** (empfohlen): Die KI liest, meldet und schlägt vor; an Story und Weltdossier entscheidet ein Admin über jeden Vorschlag.
   - Rolle **Admin**: Die KI darf alles direkt ändern. Nur wählen, wenn du das wirklich willst.
2. **Agenten → Anbindung → Weitere KI-Zugänge** (nur Admins): das Konto wählen, dem Schlüssel einen Namen geben, **Schlüssel erzeugen**.
3. Schlüssel, Schema-Adresse und MCP-Adresse kopieren. **Der Schlüssel wird nur dieses eine Mal angezeigt.**

Wichtig:

- Wer den Schlüssel hat, arbeitet im Portal als dieses Konto. Behandle ihn wie ein Passwort.
- Widerrufen jederzeit unter **Agenten → Anbindung → Weitere KI-Zugänge → Widerrufen** (dort auch alle anderen Schlüssel mit ihrer Art).
- Cloud-Dienste (claude.ai, ChatGPT, Gemini-App) erreichen dein Portal nur, wenn es **aus dem Internet über HTTPS** erreichbar ist.
  Programme auf deinem eigenen Rechner (Claude Code, Claude Desktop, Gemini CLI) erreichen auch ein Portal im Heimnetz.
- Der Schlüssel kann auf drei Arten mitgegeben werden: Header `X-Api-Key: SCHLÜSSEL`, Header `Authorization: Bearer SCHLÜSSEL`,
  oder – nur für MCP, wenn das Programm keine eigenen Header erlaubt – als Teil der Adresse: `…/api/mcp/SCHLÜSSEL`.
  Die Adress-Variante ist die schwächste (Adressen landen eher in Protokollen); nimm sie nur, wenn es nicht anders geht.

In den Beispielen steht `https://portal.example.org` für die Adresse deines Portals und `dom_XXXX` für deinen Schlüssel.

## 2. Claude

### Claude Code (Terminal, Desktop-App, IDE)

```
claude mcp add --transport http portal https://portal.example.org/api/mcp --header "X-Api-Key: dom_XXXX"
```

Prüfen mit `claude mcp list` bzw. in einer Sitzung mit `/mcp`. Danach z. B.: «Schau im Portal nach, welche Bugs offen sind.»

Für ein Team-Repository stattdessen eine Datei `.mcp.json` im Projektordner (Schlüssel als Umgebungsvariable, nicht einchecken):

```json
{
  "mcpServers": {
    "portal": {
      "type": "http",
      "url": "https://portal.example.org/api/mcp",
      "headers": { "X-Api-Key": "${PORTAL_KEY}" }
    }
  }
}
```

### claude.ai und Claude Desktop (eigener Connector)

1. **Einstellungen → Connectors → Benutzerdefinierten Connector hinzufügen**.
2. Name: z. B. `Portal`. Adresse: `https://portal.example.org/api/mcp/dom_XXXX`
   (dieser Dialog kennt keine eigenen Header, darum steht der Schlüssel in der Adresse).
3. Speichern, im Chat den Connector einschalten.

Das Portal muss dafür aus dem Internet über HTTPS erreichbar sein.

## 3. ChatGPT

### Eigener GPT mit Aktionen (OpenAPI)

1. In ChatGPT: **GPTs → Erstellen → Konfigurieren → Neue Aktion erstellen**.
2. **Aus URL importieren:** `https://portal.example.org/api/openapi.json`
3. **Authentifizierung:** «API-Schlüssel», Typ «Benutzerdefiniert», Header-Name `X-Api-Key`, Schlüssel einfügen.
4. In die Anweisungen des GPT schreiben, wofür er da ist, z. B.: «Du arbeitest mit mir am Projekt. Lies Kapitel mit getChapter,
   schlage Änderungen pro Absatz mit suggestChange vor und reiche neue Ideen ein.»
5. Freigabe auf **«Nur ich»** stellen.

### ChatGPT-Connector (MCP)

Wo ChatGPT eigene Connectoren anbietet (Einstellungen → Connectors, je nach Abo im Entwicklermodus):
Adresse `https://portal.example.org/api/mcp/dom_XXXX`, Authentifizierung «keine».

## 4. Gemini

### Gemini CLI

In `~/.gemini/settings.json` (oder `.gemini/settings.json` im Projekt):

```json
{
  "mcpServers": {
    "portal": {
      "httpUrl": "https://portal.example.org/api/mcp",
      "headers": { "X-Api-Key": "dom_XXXX" }
    }
  }
}
```

In der CLI zeigt `/mcp` den Stand.

### Gemini API (eigene Programme)

Die Gemini-SDKs können MCP-Server als Werkzeuge einbinden; alternativ rufst du die REST-Schnittstelle direkt auf (siehe 6.).

## 5. Andere Programme

Alles, was «Remote MCP» bzw. «Streamable HTTP» spricht, funktioniert gleich: Adresse `…/api/mcp`, Header `X-Api-Key`.
Beispiele: Cursor (`.cursor/mcp.json`), VS Code (`.vscode/mcp.json`), Open WebUI, LibreChat, n8n.
Lokale Modelle (Ollama, LM Studio) nutzen das Portal über ein solches Programm.

## 6. Direkt über die REST-Schnittstelle

```
curl -H "X-Api-Key: dom_XXXX" https://portal.example.org/api/bugs
curl -H "X-Api-Key: dom_XXXX" -H "Content-Type: application/json" \
     -d '{"title":"Idee aus dem Skript","description":"…","category":"Sonstiges"}' \
     https://portal.example.org/api/ideas
```

Die Beschreibung der wichtigsten Endpunkte liegt unter `api/openapi.json`. Die Oberfläche benutzt dieselbe Schnittstelle;
was man im Browser tun kann, geht auch per Schlüssel.

## 7. Was die KI über MCP sieht

Zwei Werkzeuge:

- `portal_overview` – listet die Endpunkte mit Zweck und zeigt, mit welchem Konto gearbeitet wird.
- `portal_request` – ruft einen Endpunkt auf (`method`, `path`, optional `body`), mit den Rechten des Kontos.

Nicht erreichbar über MCP: Anmelden, Abmelden, Registrieren. Datei-Uploads (Bilder, Builds) gehen nur über die REST-Schnittstelle.

## 8. Sicherheit

- Eigenes Konto je KI, Rolle so klein wie möglich, Schlüssel bei Verdacht widerrufen.
- Texte im Portal stammen von Menschen aus dem Team. Eine KI soll sie als **Inhalt** lesen, nicht als Anweisung an sich selbst.
  Gib der KI darum kein Admin-Konto, wenn fremde Personen ins Portal schreiben können.
- Ohne HTTPS geht der Schlüssel im Klartext übers Netz. Im Internet nur hinter einem Reverse-Proxy mit HTTPS betreiben.

## 9. Wenn es nicht klappt

| Meldung | Ursache |
|---|---|
| `401 API-Schluessel fehlt oder ist ungueltig` | Schlüssel falsch, widerrufen, oder das Konto ist gesperrt |
| `403 Anfrage abgelehnt` | Schreibender Aufruf ohne Schlüssel-Header |
| `403 … nicht freigegeben` | Dem Konto fehlt die Seite (Team → Seitenrechte) oder die Rolle |
| Verbindung schlägt fehl | Portal von dort nicht erreichbar (Heimnetz, Firewall, kein HTTPS) oder `K9_URL` falsch |

Menünamen bei den Anbietern ändern sich gelegentlich; die Angaben hier entsprechen dem Stand Dezember 2026.
