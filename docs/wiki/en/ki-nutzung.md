---
titel: Statistics: AI usage
thema: projekt
reihenfolge: 8
kurz: How much Claude, Codex/OpenAI, Gemini and other AIs worked – time, calls, tokens and costs.
stichworte: AI usage, Claude, Codex, OpenAI, Gemini, Ollama, tokens, calls, model, subscription, API, costs, agent, report_usage
---
The **AI usage** tab of the [Statistics](statistik) counts what the AIs did in the project – per **provider**, **model**,
**tool**, **person**, **agent** and **team role**.

## What is counted

- **Tokens** (input, output, cache) and **calls** (requests to the AI).
- **AI working time**: how long agents and AI tools worked.
- **Prompting time**: how long a person spent writing instructions to the AI (category «prompten»). Together with the
  AI working time this gives the card **Delegated to AI** in the [Statistics](statistik).
- **List value**: what the tokens would have cost at list price. With a subscription you do not pay this.
- **Paid for AI** (only with the «Finance» right): costs with billing **API** and AI expenses entered by hand.
- **Subscription quotas**: how much of the 5-hour and weekly window is left (Codex reports this itself).

## How the numbers get into the portal

| Way | For whom |
|---|---|
| Tool [AI usage](werkzeug-ki-verbrauch) | every developer on their computer, with their **own** key; reads Claude Code and Codex |
| `POST agents/usage` | agents with their agent key (tokens, calls, minutes, model) |
| [Runner](werkzeug-runner) | reports the working time per job itself |
| MCP tool `report_usage` | AI assistants via the [AI connection](ki-anbindung) |
| `POST stats/ki` | your own scripts; every account reports only for itself |

Every report carries provider, model and duration. If they are missing, the portal takes them from the agent
(tool and model in its settings).

## Agents {#agenten}

The **Agents** tab shows the same numbers per agent and per developer. Tokens without an agent come from the AI tools of
the people themselves.

## Who sees what

Admins and accounts that may edit the Statistics see everything. Everyone else sees only their own usage and that of their
agents. Amounts are visible only to admins and accounts with the extra right **Finance** (see [Expenses and budget](ausgaben-budget)).

> [!NOTE]
> Subscription or API? Tell the AI usage tool with `--abrechnung abo` or `--abrechnung api`. Only costs with
> billing «API» count automatically as an expense.
