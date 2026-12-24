# OptiFish4

Fangauswertung für Russian Fishing 4: welche Fischart wo, in welcher Tiefe, zu welcher Tageszeit und bei welchem Wetter am besten beißt.

Webseite: https://optifish4.com

## Was ist das?

- **Webseite** (dieses Repository): zeigt jedem Spieler seine eigenen Fänge und, zusammengefasst, die Fänge aller Spieler (nach Fischart, Position, Tiefe, Uhrzeit und Wetter).
- **Tool** (separat): liest ausschließlich den Bildschirm, erkennt Fang, Gewicht, Silber und Erfahrungspunkte und lädt sie in das eigene Konto.

## Wichtig

- Inoffizielles Fan-Projekt. Es ist nicht mit den Entwicklern von Russian Fishing 4 verbunden und wird von ihnen nicht unterstützt.
- Das Tool liest nur, was auf dem Bildschirm zu sehen ist. Es sendet keine Eingaben an das Spiel, steuert nichts und greift nicht auf den Spielspeicher zu.
- Die Fischbilder und Animationen sind selbst erstellt beziehungsweise KI-generiert. Es werden keine Grafiken aus dem Spiel verwendet.
- In der Gesamtauswertung erscheinen nur Gruppen mit mindestens 20 Fängen von mindestens 3 Spielern. Einzelne Fänge, Benutzernamen und E-Mail-Adressen sind dort nie sichtbar.
- Jeder kann sein Konto samt aller Fänge jederzeit selbst löschen (Seite „Konto“).

## Aufbau der Webseite

Statische Seiten für GitHub Pages, keine eigene Serverlogik:

| Datei | Inhalt |
|---|---|
| `index.html` | Meine Fänge (nach Anmeldung), sonst Beispieldaten |
| `konto.html` | Registrieren, Anmelden, Passwort zurücksetzen, Benutzername, Konto löschen |
| `spieler.html` | Auswertung aller Spieler |
| `datenschutz.html` | Datenschutz |
| `admin.html` | Verwaltung (nur für den Betreiber, Zugriff über Supabase-Anmeldung) |
| `config.js` | Adresse der Datenbank und **öffentlicher** Schlüssel (siehe unten) |

Daten und Anmeldung liegen bei Supabase. Der Zugriff ist durch Row Level Security geschützt: Jeder sieht nur seine eigenen Zeilen, die Gesamtauswertung kommt aus Ansichten mit Mindestanzahl.

## Geheimnisse

In diesem Repository liegt nichts Geheimes. `config.js` enthält nur die Projekt-Adresse und den öffentlichen (publishable/anon) Schlüssel, der für den Browser gedacht ist. Der geheime `service_role`-Schlüssel gehört nie in dieses Repository und nie auf die Webseite.

## Kontakt

admin@optifish4.com
