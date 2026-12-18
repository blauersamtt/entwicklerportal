---
titel: Test rig
thema: rueckmeldungen
reihenfolge: 7
kurz: Follow automatic test runs live – frames per second, errors, progress and history.
stichworte: test rig, test run, FPS, frames per second, performance, automatic, live
---
A **test rig** is a computer that starts the game automatically and measures along the way: frames per second, units,
hangs and errors. The page shows the run **live** (refreshed every 10 seconds). You find the same view in
[Statistics](statistik) on the **Test rig** tab next to «Agents».

![A test run live](bild:testrechner)

## What you see

- **Status** (running, done, error, cancelled) and **progress** compared with the planned duration.
- **Frames per second**: current, average and lowest value, plus a **history curve**.
- **Errors** by type, custom metrics and the result.
- **Earlier runs** for comparison. A run in progress is at the top.

Runs are shown only on this page, no longer in the [Cockpit](cockpit) or the [Statistics](statistik).
While a run is in progress, the figure in the sidebar shows "Test machine is measuring", and the test rig counts as a
[built-in connection](agenten-uebersicht#eingebaut).

## Setting up a test rig

The test rig reports through the [Test rig](werkzeug-testrechner) tool. It starts any command (e.g.
the game in test mode), reads measurement points from the output and sends them to the portal. The page itself explains
under "How a test rig reports" which details are possible.

> [!NOTE]
> Every key of an account with write access to the page "Test machine" may report – also the key of your own agent.
> Check: `python gildwerk_config.py pruefen` shows per tool whether it works with the key. Only admins delete test machines.
> Game keys have no access.

> [!NOTE]
> **In the menu:** Development › Testing [+] › Test rig.
