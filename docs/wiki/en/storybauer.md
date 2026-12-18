---
titel: Story builder
thema: story
reihenfolge: 3
kurz: Talk about the story with one or more AIs – with all the project knowledge as background.
stichworte: story builder, AI, chat, story, bridge, models, save as story idea
---
In the **Story builder** you ask an AI questions about the story, e.g. "Where does the threat come from?". The AI knows
the project's world bible, story, spec and asset catalog. Several models can answer at the same time.

![The Story builder](bild:storybauer)

## How to use the Story builder

1. Open **Story builder** and create a **New topic**.
2. Write a question and choose the models that should answer.
3. The answers appear as soon as the bridge has delivered them.
4. Send good answers to the [Story ideas](story-ideen) with **Save as story idea**.

## Requirements

- A **bridge** must be running: the [Story builder bridge](werkzeug-bruecke) tool on a computer with your AI subscription.
  Without a bridge, questions stay in the queue. On a server with SSH, `server.py --bruecke` works as well
  (see [Bridge over SSH](werkzeug-bruecke#ssh)). The bridge appears as a [built-in connection](agenten-uebersicht#eingebaut);
  while it is writing, the figure in the sidebar shows "The story builder is writing".
- The **Story builder** permission (admins always; otherwise as an extra permission in the [team role](teamrollen)).
