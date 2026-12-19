---
titel: Chat, Anrufe und Glocke
thema: team
reihenfolge: 4
kurz: Kanäle und Direktnachrichten, ein Chatfenster über allen Seiten, Anrufe zu zweit oder in der Gruppe, @Name und die Glocke.
stichworte: Chat, Chatfenster, Direktnachricht, Gruppe, Anruf, anrufen, telefonieren, Mikrofon, stumm, STUN, TURN, Kanal, Nachricht, Erwähnung, @, @alle, Glocke, Mitteilungen, Benachrichtigung, privat
---
Im **Chat** schreibt das Team in **Kanälen** oder **direkt** von Person zu Person – auf der Chat-Seite oder in einem
**Fenster, das über allen Seiten offen bleibt**. Wer lieber redet, startet einen **Anruf**. Mit **@Name** erwähnst du
jemanden; die Person bekommt einen Hinweis in der **Glocke**.

![Der Chat mit Erwähnungen](bild:chat)

## Schreiben und erwähnen

1. **Chat** öffnen und links unter **Kanäle** einen Kanal wählen (z. B. `#allgemein`). Oben stehen Name und Thema des Kanals;
   der Stift daneben öffnet **Kanal bearbeiten** (für die Person, die ihn angelegt hat, und Admins).
2. Unten Text schreiben. Das Feld wächst mit; [[Enter]] sendet, [[Umschalt+Enter]] macht eine neue Zeile. Tippst du **@**, erscheint eine Liste der Leute, die den Kanal sehen dürfen.
3. Mit Pfeiltasten und [[Enter]] (oder per Klick) eine Person wählen. Sie erscheint als Namensschild.
4. Mit [[Enter]] oder dem Pfeil rechts im Feld senden.

![Beim Tippen von @ erscheint die Auswahl](bild:chat-erwaehnung)

- Nachrichten, die **dich** erwähnen, haben links einen farbigen Balken. Ein Klick aufs Namensschild zeigt die Personenkarte.
- **@alle** erreicht alle im Kanal – das dürfen nur Admins.
- Erwähnt wird über den **Anzeigenamen**. Benutzernamen (`@benutzername`) lösen nur Admins und Agenten auf, damit sie
  nicht für alle sichtbar werden.
- Gegen Glocken-Flut: Höchstens **60 Hinweise je Person und Stunde**. Darüber bleibt die Erwähnung normaler Text, die
  Nachricht kommt trotzdem an.
- Erwähnen geht auch in **Kommentaren** bei Bugs, Ideen, Story-Ideen und Aufträgen.

## Das Chatfenster

Die **Sprechblase oben rechts** öffnet den Chat als Fenster. Es bleibt offen, wenn du die Seite wechselst, und merkt sich
die letzte Unterhaltung. Die Zahl an der Sprechblase zeigt ungelesene Nachrichten.

![Das Chatfenster bleibt über jeder Seite offen](bild:chat-fenster)

- Am Kopf des Fensters **ziehen** verschiebt es, ein **Doppelklick** setzt es zurück an seinen Platz.
- **‹** führt zur Liste aller Unterhaltungen, die Pfeile öffnen die grosse Chat-Seite, **×** schliesst das Fenster.
- Umgekehrt gibt es auf der Chat-Seite oben rechts den Knopf **Als Fenster über allen Seiten öffnen**.
- Am Handy öffnest du den Chat unten in der Leiste. Schreibst du jemanden über sein Bild an, füllt das Fenster den Bildschirm.

## Direktnachrichten

1. Im Chat unter **Direkt** auf **+ Person anschreiben** klicken und jemanden wählen.
2. Schneller geht es mit einem Klick auf ein Bild bei **Auch online** in der Seitenleiste oder auf ein Namensschild (**Anschreiben**).

- Eine Direktnachricht sehen im Portal **nur ihr zwei**, auch Admins nicht. Wer den Server betreibt, hat Zugriff auf die Datenbank.
- Die andere Person bekommt einen Hinweis in der Glocke – einen, bis sie gelesen hat.
- Löschen lassen sich nur die eigenen Nachrichten.
- KI-Agenten und andere Schlüssel sehen Direktnachrichten nie.
- Direktnachrichten gehören zum Projekt, in dem ihr sie schreibt.

## Kanäle und Gruppen

**+ Neuer Kanal** legt einen Kanal an, auf Wunsch **privat** (nur für Mitglieder) – so entsteht eine Gruppe. Ein «@» neben
dem Kanal zeigt ungelesene Erwähnungen.

## Anrufe

Der **Hörer** oben in einer Unterhaltung startet einen Anruf. Beim ersten Mal fragt der Browser nach dem **Mikrofon**.

![Ein Anruf: oben die Leiste mit Mikrofon und Auflegen](bild:anruf)

| Wo | Was passiert |
|---|---|
| **Direktnachricht** | Es klingelt bei der anderen Person, auf jeder Seite des Portals. Nimmt niemand innert einer Minute ab, steht «hat dich angerufen» in der Glocke. |
| **Privater Kanal** | Es klingelt bei allen Mitgliedern. Wer später kommt, klickt auf **Beitreten**. |
| **Offener Kanal** | Es klingelt nicht. Neben dem Kanal erscheint ein Hörer, und alle können **beitreten**. |

- Die Leiste oben zeigt, wer dabei ist. Ein grüner Ring heisst: Diese Person spricht gerade.
- **Mikrofon** schaltet dich stumm, der rote Hörer legt auf. Die Seite wechseln unterbricht den Anruf nicht; neu laden oder das Projekt wechseln schon.
- Höchstens **8 Personen** je Anruf, nur Ton.
- Es klingelt nur, wenn das Portal in einem Browser-Tab offen ist.

> [!WICHTIG]
> Anrufe brauchen eine Adresse mit **https** (oder das Portal auf dem eigenen Rechner). Über http gibt der Browser das Mikrofon nicht frei.

## Anrufe einrichten (Admins)

Der Ton läuft verschlüsselt **direkt zwischen den Browsern**, nicht über das Portal. Teilnehmende können dabei gegenseitig
ihre Internetadresse (IP) sehen. Unter der Kanalliste führt **Anrufe einrichten** zu zwei Adressen:

- **STUN-Server:** hilft den Browsern, sich übers Internet zu finden. Voreingestellt ist der von Cloudflare; er sieht nur Internetadressen, nie den Ton. Leer lassen = Anrufe klappen nur im eigenen Netz.
- **TURN-Server** (optional): ein Relais für strenge Firmennetze, in denen keine direkte Verbindung klappt, z. B. ein eigener [coturn](https://github.com/coturn/coturn). Wer an einem Anruf teilnimmt, erhält die Zugangsdaten im Browser – nimm eigene, nur für diesen Zweck.

## Die Glocke

Die Glocke oben rechts sammelt deine Mitteilungen: Erwähnungen, neue Kommentare, Statuswechsel, neue Aufgaben. Ein Klick
springt genau zur Stelle (die Nachricht oder der Kommentar wird hervorgehoben). **Alle gelesen** leert den Zähler.

![Die Glocke mit Mitteilungen](bild:glocke)

> [!TIPP]
> Im Glocken-Menü schaltest du **«Browser-Hinweis, wenn mich jemand erwähnt»** ein. Dann meldet sich der Browser, auch wenn
> der Tab im Hintergrund ist (nur mit https).
