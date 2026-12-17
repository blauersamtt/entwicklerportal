---
titel: Subscription or API key?
thema: agenten
reihenfolge: 8
kurz: When an AI subscription (Claude Code, Codex) is enough and when an API key is better – e.g. for the overall picture and the test player.
stichworte: subscription, API, API key, tokens, Claude Pro, Claude Max, ChatGPT Plus, Anthropic, OpenAI, cost, overall picture, test player, ongoing task
---
AI agents need an AI tool. There are two ways, and both work with Gildwerk. Which one fits depends on the task. The portal
itself never pays for anything and never sees your keys.

![The hint «Subscription or API key?» on the agents overview](bild:abo-api)

## The two ways

| | AI subscription via the command line | API key |
|---|---|---|
| Examples | Claude Code (`claude -p`), Codex (`codex exec -`) with Claude Pro/Max or ChatGPT Plus | key from Anthropic or OpenAI |
| Sign-in | your sign-in in the tool; the computer has to run and be signed in | key in the environment or in `~/.gildwerk/config.json` |
| You pay | through the subscription (with its limits) | per use (tokens) |
| Good for | work on the code while you are around | ongoing tasks without you: [overall picture](gesamtbild), [A.I test player](ki-testspieler), summaries at night |

> [!TIP]
> Depending on the subscription, API credit may already be included. For the overall picture a small model with a large context is usually enough.

## API key for the overall picture

The [overall picture watcher](werkzeug-gesamtbild) talks to the API directly, without a command line tool:

```
$env:ANTHROPIC_API_KEY = "<your key>"
python tools/gildwerk_gesamtbild.py --dauernd --api anthropic
```

For OpenAI: set `OPENAI_API_KEY` and use `--api openai`. Choose the model with `--modell`. Instead of the environment you can
put the key into `~/.gildwerk/config.json` (`anthropic_api_key` or `openai_api_key`).

- The key stays on your computer. The tool never prints it and never sends it to the portal.
- The tool reports usage (tokens) under **Statistics › AI usage** (see [AI usage](ki-nutzung)).

> [!WARNING]
> Never put keys into a repo, a task, a chat or a screenshot.

## Where the portal points this out

The collapsible hint **Subscription or API key?** is on the [agents overview](agenten-uebersicht), on
[Connection](anbindung), on the [overall picture](gesamtbild) and on the [A.I test player](ki-testspieler).
