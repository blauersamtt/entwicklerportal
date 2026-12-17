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

## First: connect the test player agent {#verbinden}

Playing only happens when a **test player agent is connected**: the picker on a test rig with your game. As long as it
does not report in, the page shows the card **1. Connect the test player agent** and locks **New job**, **Play now**,
**Play on schedule** and **play automatically**. Reading reports always works.

![The card «Connect the test player agent»](bild:kitest-verbinden)

1. Install the [tools](werkzeuge) on the test rig.
2. Start the picker permanently: `python tools/gildwerk_kitest.py --dauernd --cmd "<player command>"` (or `start-testspieler`).
3. It reports every minute. After one minute at most, the top shows in green **connected: <name>, last seen …**.

If it does not report for ten minutes, it counts as not connected again. The server then refuses new or released jobs
(message «No test player agent connected»).

> [!NOTE]
> **Admins only: Queue anyway.** This lets you create and release jobs although nobody is playing right now. They wait
> until a picker comes. Whether a subscription or an API key fits better: [Subscription or API key?](abo-oder-api)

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
