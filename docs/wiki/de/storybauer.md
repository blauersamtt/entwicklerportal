---
titel: Storybauer
thema: story
reihenfolge: 3
kurz: Mit einer oder mehreren KIs über die Geschichte sprechen – mit dem ganzen Projektwissen als Hintergrund.
stichworte: Storybauer, KI, Chat, Geschichte, Brücke, Modelle, Story-Idee übernehmen
---
Im **Storybauer** stellst du einer KI Fragen zur Geschichte, z. B. «Woher kommt die Bedrohung?». Die KI kennt dabei
Weltdossier, Story, Leistungsheft und den Asset-Katalog des Projekts. Mehrere Modelle können gleichzeitig antworten.

![Der Storybauer](bild:storybauer)

## So benutzt du den Storybauer

1. **Storybauer** öffnen und ein **neues Thema** anlegen.
2. Frage schreiben und die Modelle wählen, die antworten sollen.
3. Die Antworten erscheinen, sobald die Brücke sie geliefert hat.
4. Gute Antworten mit **Als Story-Idee übernehmen** zu den [Story-Ideen](story-ideen) schicken.

## Voraussetzungen

- Eine **Brücke** muss laufen: das Werkzeug [Storybauer-Brücke](werkzeug-bruecke) auf einem Rechner mit deinem KI-Abo.
  Ohne Brücke bleiben Fragen in der Warteschlange. Auf einem Server mit SSH geht es auch mit `server.py --bruecke`
  (siehe [Brücke per SSH](werkzeug-bruecke#ssh)). Die Brücke erscheint als [eingebaute Verbindung](agenten-uebersicht#eingebaut);
  während sie schreibt, zeigt die Figur in der Seitenleiste «Der Storybauer schreibt».
- Das Recht **Storybauer** (Admins immer; sonst als Zusatzrecht in der [Teamrolle](teamrollen)).
