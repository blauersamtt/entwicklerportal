---
titel: A.I test player
thema: rueckmeldungen
reihenfolge: 8
kurz: An AI plays the game according to a job, reports results and creates bugs when needed.
stichworte: AI test player, test player, automatic play, schedule, bot, test job, result
---
The **A.I test player** lets an AI (or a built-in bot) play the game. You describe what should be tested;
a pickup on a computer plays and reports the results back.

![The A.I test player with jobs](bild:kitest)

## Creating a test job

1. Open **A.I test player** and choose **New job**.
2. Write a **Title** and a **Target**, e.g. "Save three times and load again. Watch out for lost items."
3. What should be recorded: values, actions, notes, errors, images.
4. Choose the **Game settings** (e.g. level, difficulty) and the **AI** (provider, model, thinking level) or "none" for the built-in bot.
5. Status: **Draft** (waits), **Open** (play immediately) or **Planned** (in the next time window).

## Schedule and pickup

- Under **Schedule** you set time windows (e.g. at night), with a time zone. Planned jobs only run within them.
- The pickup is the [A.I test player](werkzeug-testspieler) tool on a computer that has the game.
- Every run also appears under [AI jobs](auftragsbrett) (role "tester").

## Results

Every run shows values, actions, notes, errors, images and the AI time used. With **Create bug**, a finding
becomes a [bug](bugs) right away.

> [!NOTE]
> Under **Settings** you adapt the game settings fields and the catalog of test areas to your game.

> [!NOTE]
> **In the menu:** Development › Testing [+] › A.I test player.
