---
titel: Code
thema: entwicklung
reihenfolge: 2
kurz: Code-Stände als ZIP hochladen und im Browser ansehen – mit Dateibaum und Zeilennummern.
stichworte: Code, Quelltext, Stand, Snapshot, ZIP, Commit, Dateien ansehen, Syntaxfarben, Dateisymbole
---
Unter **Code** liegen **Code-Stände** des Spiels: ein ZIP des Quelltexts zu einem Commit. Im Browser siehst du den
Dateibaum und jede Datei mit Zeilennummern – ohne Programmierwerkzeug.

![Ein Code-Stand im Browser](bild:code)

## Einen Code-Stand ansehen

1. **Code** öffnen und oben einen Stand wählen.
2. Links im **Dateibaum** eine Datei anklicken. Die Ordner sind zuerst zugeklappt; ein Klick öffnet sie.
3. Die Datei erscheint rechts als Reiter mit Zeilennummern und **Syntaxfarben** (C++, C#, Python, PowerShell, JavaScript,
   GDScript, JSON, INI u. a.). Jede Datei im Baum hat ein Symbol in der Farbe ihrer Art. Die Leiste unten zeigt Commit,
   Zeilen, Grösse und Sprache. Mit **ZIP** lädst du den ganzen Stand herunter.

## Einen Code-Stand hochladen (Admins)

Mit dem Formular **Hochladen**: ZIP wählen, Commit (oder Changelist/Revision), Nachricht und Datum angeben. Bis 64 MB.
Es bleiben die neusten 20 Stände. Meist lädt ein Skript oder Agent den Stand automatisch hoch.

> [!TIPP]
> Über den Reiter **Audits** lässt du den Code von KI-Agenten prüfen – siehe [Audits](audits). Der Reiter **Übergaben**
> führt zu den [Übergaben](changelog-uebergaben#uebergaben).

> [!HINWEIS]
> **Im Menü:** Entwicklung › Code [+] › Code (Reiter: Code | Audits | Übergaben).
