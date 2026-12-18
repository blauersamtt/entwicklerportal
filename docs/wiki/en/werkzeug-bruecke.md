---
titel: Tool: Story builder bridge
thema: werkzeuge
reihenfolge: 3
kurz: The bridge answers questions from the story builder using the AI on your computer.
stichworte: bridge, story builder, AI, subscription, queue
quelle: ../../tools/TOOL-BRIDGE.md
---
{{quelle}}

> [!TIP]
> How to install the tool is explained under [Tools on your computer](werkzeuge).

## Without the tool: bridge over SSH {#ssh}

If the portal runs on a server you can reach via SSH, the bridge can also ask there directly without this tool:
`python server.py --bruecke SECONDS [--project SHORTNAME]`, with the list of AIs as JSON on standard input
(`{"models": [{"id": "claude"}]}`). The call waits up to SECONDS (at most 50) for a question to one of these AIs and returns it
as JSON (like `POST storybauer/bridge/poll`). Without `--project` the first project is used. The answer goes back as usual via
`server.py --claude POST storybauer/bridge/answer`. As long as the bridge checks in, it appears as the
[built-in connection](agenten-uebersicht#eingebaut) "Story builder bridge".
