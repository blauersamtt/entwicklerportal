# Tool: story builder bridge

**What for:** on the **Story builder** page the team develops the story in a conversation with an AI. The AI does not run
in the portal but through this bridge on your computer: it tells the portal which models are available, fetches waiting
questions, hands them to your AI (with the state of world dossier, story, story ideas and specification) and delivers
the answer.

**Who needs it:** one computer in the team whose AI subscription should be used for the story builder. Several bridges at
once are not needed.

## Requirements

- Tools installed ([guide](../TOOLS-GUIDE.md)).
- AI tool installed and signed in (test: `claude -p "Hello"`).

## Setting up

Answer `y` at «Set up story builder bridge?» in the installer:

| Question | Example | Meaning |
|---|---|---|
| Working folder | empty | where the AI command starts |
| Models as id=command | `claude=claude -p;local=ollama run llama3` | each id appears as a selectable model in the story builder; separate several with `;` |

## Starting

`start-bruecke` by hand or automatically at login (installer).

## How you can see that it runs

1. Open the **Story builder** page: the bridge is shown as reachable at the top, your models can be selected.
2. Ask a question: after a short while the AI's answer appears in the conversation.
3. The log `logs/bruecke.log` shows «Frage #… an claude» (question to claude).

## Settings

| Field | Meaning |
|---|---|
| `bruecke.bots` | list `id=command`, separated by `;` |
| `bruecke.ordner` | working folder |

## Troubleshooting

| What you see | What to do |
|---|---|
| Bridge «not reachable» | Is `start-bruecke` running? Is the project right (key from the right project)? The display needs up to two minutes. |
| Answer «Code 1: …» in the conversation | AI tool not signed in or quota used up; test it in a terminal. |
| «--bot erwartet kennung=Befehl» | The setting `bruecke.bots` has the form `name=command`. |
| No answer | Time limit 15 minutes; very long stories need a model with a large context. |

[Back to the overview](../TOOLS-GUIDE.md)
