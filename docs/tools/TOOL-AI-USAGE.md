# Tool: report AI usage

**What for:** reads the logs of your AI tools on this computer and reports the numbers to the **Statistics** page: requests
and tokens per day and model, the working time of the Claude Code sessions, your own time spent prompting and the state of the Codex quota. Only numbers
leave the computer, never the content of your conversations.

**Who needs it:** every developer with an AI subscription, so the statistics show what the AIs used in the project.
Your own key is enough (not a game key): the numbers count for you and your team role and appear under
Statistics › AI usage. Even with an agent key they count for **you** (the person), not for the agent: what an agent uses
itself is reported separately by the runner and the agent. With `--abrechnung abo` or `--abrechnung api` you say whether you have a subscription or pay per use.

## What is read

| Source | Location | What |
|---|---|---|
| Claude Code | `~/.claude/projects/` | requests, tokens (input, output, cache write, cache read) per day and model; working time per session (gaps over 5 minutes do not count); your time spent prompting (blocks of your messages, gaps up to 10 minutes, 2 minutes lead time) |
| Codex | `~/.codex/sessions/` | requests and tokens per day and model; quota (5-hour window and week) in percent |

Every entry carries your name (setting «name»). A second run replaces the numbers instead of doubling them, and the
numbers of several developers do not collide.

## Setting up

Answer `y` at «Set up report AI usage?» in the installer. Question «Count only these repo folders»: leave empty if you
only work on this project on this computer; otherwise give your game repo folder (several with `;`), so sessions of other
projects are not counted. Question «Do NOT count these folders»: folders another tool already reports. Question
«Which logs»: `claude` if Codex is already reported some other way.

## Starting

Automatically every hour (installer) or `start-ki-verbrauch`. Look first only: `start-ki-verbrauch -- --dry-run`.

## How you can see that it runs

1. `start-ki-verbrauch -- --dry-run --lang en` shows e.g. «Claude Code 12 logs, 5 days, 380 requests, 4'100'000 tokens».
2. The real run reports «Reported: 40 new, 0 updated», the next one «0 new, 40 updated».
3. **Statistics** page: tokens and quota appear under AI, the AI agents' working time and your time «prompting» under time.
   The card **Delegated to AI** shows how long Claude worked for you; in the [Braingraph](braingraph) a stream flows from you
   to Claude.

## Settings

| Field | Meaning |
|---|---|
| `ki-verbrauch.repo` | only sessions in these folders (list with `;`) |
| `ki-verbrauch.ohne` | do NOT count sessions in these folders, e.g. because another tool already reports them (list with `;`) |
| `ki-verbrauch.quelle` | which logs: `alle` (default), `claude` or `codex` |
| `ki-verbrauch.wer` | name in the statistics (default: your name) |
| `ki-verbrauch.preise` | file with list prices for the API equivalent in USD |

Price file (JSON, USD per million tokens: input, cache write, cache read, output), e.g.
`{"claude-sonnet-5-5": [2, 2.5, 0.10, 10]}`. This is only the equivalent; a subscription costs a fixed amount.
Monthly subscription prices and quotas that are not in the logs (e.g. the Claude subscription) are entered by hand on the
Statistics page.

## Troubleshooting

| What you see | What to do |
|---|---|
| «0 logs» | The AI tool has not saved anything on this computer yet, or saves elsewhere (`CLAUDE_CONFIG_DIR`, `CODEX_HOME`). |
| Too much counted | Limit it with `ki-verbrauch.repo` to your game folder. Delete old entries on the Statistics page. |
| Counted twice | Another tool already reports the same folders. Leave those folders out with `ki-verbrauch.ohne`, or Codex with `ki-verbrauch.quelle` = `claude`. |
| «Error 403» | The key is a game key, or the portal is older (there it still needs an admin key). |
| «--seit as YYYY-MM-DD» | Write the date like this: `2026-12-01`. |

[Back to the overview](../TOOLS-GUIDE.md)
