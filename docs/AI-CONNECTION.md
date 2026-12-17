# Connecting AI assistants (Claude, ChatGPT, Gemini and others)

🇩🇪 Deutsch: [KI-ANBINDUNG.md](KI-ANBINDUNG.md)

An AI assistant can work in the portal like a team member: read and summarise bugs and ideas, create new ones, suggest
changes to the story and world bible, keep the changelog. It works **as one account of the portal** and may do exactly
what that account may do.

There are two ways. Both use the same API key.

| Way | Address | For |
|---|---|---|
| **MCP** (Model Context Protocol) | `https://YOUR-PORTAL/api/mcp` | Claude (Code, Desktop, claude.ai), Gemini CLI, ChatGPT connectors, Cursor, VS Code and any other MCP client |
| **OpenAPI** (REST API) | `https://YOUR-PORTAL/api/openapi.json` | Custom GPTs in ChatGPT ("Actions"), your own scripts, automations (n8n, Make, Zapier) |

## 1. Preparation in the portal (once, as admin)

1. **Team → Create account:** a separate account for the AI, e.g. username `claude` or `chatgpt`.
   - Role **Member** (recommended): the AI reads, reports and suggests; an admin decides on every suggestion to story and world bible.
   - Role **Admin**: the AI may change everything directly. Only choose this if you really want it.
2. **Agents → Connection → More AI access** (admins only): pick the account, name the key, **Generate key**.
3. Copy key, schema address and MCP address. **The key is shown only this once.**

Important:

- Whoever has the key works in the portal as that account. Treat it like a password.
- Revoke at any time under **Agents → Connection → More AI access → Revoke** (where all other keys are listed with their type, too).
- Cloud services (claude.ai, ChatGPT, the Gemini app) can only reach your portal if it is reachable **from the internet over HTTPS**.
  Programs on your own machine (Claude Code, Claude Desktop, Gemini CLI) also reach a portal in your home network.
- The key can be passed in three ways: header `X-Api-Key: KEY`, header `Authorization: Bearer KEY`, or – MCP only, when the
  client allows no custom headers – as part of the address: `…/api/mcp/KEY`. The address variant is the weakest
  (addresses end up in logs more easily); use it only when there is no other way.

In the examples `https://portal.example.org` stands for your portal's address and `dom_XXXX` for your key.

## 2. Claude

### Claude Code (terminal, desktop app, IDE)

```
claude mcp add --transport http portal https://portal.example.org/api/mcp --header "X-Api-Key: dom_XXXX"
```

Check with `claude mcp list`, or `/mcp` inside a session. Then for example: "Look in the portal which bugs are open."

For a team repository use a `.mcp.json` file in the project folder instead (key as environment variable, do not commit it):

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

### claude.ai and Claude Desktop (custom connector)

1. **Settings → Connectors → Add custom connector**.
2. Name: e.g. `Portal`. Address: `https://portal.example.org/api/mcp/dom_XXXX`
   (this dialog has no custom headers, so the key is part of the address).
3. Save and enable the connector in the chat.

The portal must be reachable from the internet over HTTPS for this.

## 3. ChatGPT

### Custom GPT with Actions (OpenAPI)

1. In ChatGPT: **GPTs → Create → Configure → Create new action**.
2. **Import from URL:** `https://portal.example.org/api/openapi.json`
3. **Authentication:** "API key", type "Custom", header name `X-Api-Key`, paste the key.
4. Describe in the GPT's instructions what it is for, e.g.: "You work with me on the project. Read chapters with getChapter,
   suggest changes per paragraph with suggestChange and submit new ideas."
5. Set sharing to **"Only me"**.

### ChatGPT connector (MCP)

Where ChatGPT offers custom connectors (Settings → Connectors, developer mode depending on plan):
address `https://portal.example.org/api/mcp/dom_XXXX`, authentication "none".

## 4. Gemini

### Gemini CLI

In `~/.gemini/settings.json` (or `.gemini/settings.json` in the project):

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

`/mcp` in the CLI shows the status.

### Gemini API (your own programs)

The Gemini SDKs can use MCP servers as tools; alternatively call the REST API directly (see 6).

## 5. Other programs

Anything that speaks "remote MCP" / "Streamable HTTP" works the same way: address `…/api/mcp`, header `X-Api-Key`.
Examples: Cursor (`.cursor/mcp.json`), VS Code (`.vscode/mcp.json`), Open WebUI, LibreChat, n8n.
Local models (Ollama, LM Studio) use the portal through such a program.

## 6. Directly through the REST API

```
curl -H "X-Api-Key: dom_XXXX" https://portal.example.org/api/bugs
curl -H "X-Api-Key: dom_XXXX" -H "Content-Type: application/json" \
     -d '{"title":"Idea from a script","description":"…","category":"Sonstiges"}' \
     https://portal.example.org/api/ideas
```

The main endpoints are described in `api/openapi.json`. The web interface uses the same API; whatever you can do in the
browser also works with a key.

## 7. What the AI sees through MCP

Two tools:

- `portal_overview` – lists the endpoints with their purpose and shows which account is in use.
- `portal_request` – calls one endpoint (`method`, `path`, optional `body`) with the account's rights.

Not available through MCP: sign in, sign out, register. File uploads (images, builds) only work through the REST API.

## 8. Security

- One account per AI, the smallest role that works, revoke the key when in doubt.
- Texts in the portal are written by people on the team. An AI should read them as **content**, not as instructions to itself.
  So do not give the AI an admin account if people you don't fully trust can write to the portal.
- Without HTTPS the key travels in clear text. On the internet, only run it behind a reverse proxy with HTTPS.

## 9. Troubleshooting

| Message | Cause |
|---|---|
| `401 API-Schluessel fehlt oder ist ungueltig` | Key wrong or revoked, or the account is locked |
| `403 Anfrage abgelehnt` | Writing call without a key header |
| `403 … nicht freigegeben` | The account lacks the page (Team → page rights) or the role |
| Connection fails | Portal not reachable from there (home network, firewall, no HTTPS) or `K9_URL` wrong |

Menu names at the providers change now and then; this reflects December 2026.
