# Angular Signals – Live-Labor & Referenz

Interaktive Lern- und Nachschlageseite für Angular Signals, Signal Forms (`@angular/forms/signals`) und die Utilities aus
[`@ddtmm/angular-signal-generators`](https://github.com/DDtMM/angular-signal-generators).
Gestaltet im Stil der „CSS Hacks“-Referenz (editlicious) und für Bildschirmaufnahmen (YouTube) optimiert.

## Starten

```bash
npm install
npm start          # http://localhost:4200
npm test           # Inhalts- und Suchtests (Vitest)
npm run build      # Produktions-Build nach dist/
```

## Seiten

| Route | Inhalt |
| --- | --- |
| `/` | Einführung, Suche, Kategorien, Karten für alle Einträge, Favoriten & zuletzt angesehen |
| `/katalog` | Filter nach Kategorie, Anwendungsfall, Konzept + Volltextsuche – alles in der URL (`?q=&cat=&use=&concept=`) |
| `/signal/:id` | Detailseite: Live-Demo / Code-Tab, Signatur, Parameter, Ein-/Ausgabe, „Wann nützlich?“, „Was passiert bei Änderung?“, Stolperstellen, Vergleich, Kompatibilität, Verwandtes |
| `/getting-started` | Installation, erste Komponente, verifizierte Versionsangaben |
| `/api` | Alle Signaturen gruppiert, mit Anker pro Eintrag (`/api#api-debounceSignal`) |

Suche überall mit <kbd>/</kbd> oder <kbd>Ctrl/⌘ K</kbd> (Tastatur: ↑ ↓ Enter Esc).

## Aufbau

```
src/app/
  core/       Datenmodell (models.ts), Suche & Filter, Favoriten/Verlauf, Theme, URL-Zustand, Highlighter
  content/    Inhalte – ein SignalEntry pro Funktion, getrennt von der Darstellung
  demos/      echte, kontrollierte Demo-Komponenten + registry.ts (Lazy-Loading je Eintrag)
  shared/     Code-Block, Signal-Fluss, Werteverlauf, Marble-Zeitstrahl (marble.ts + marble-timeline.ts)
  pages/      Start, Katalog, Detail, Getting Started, API, 404
```

### Neuen Eintrag ergänzen

1. `SignalEntry` in einer Datei unter `src/app/content/` anlegen (Signaturen wörtlich aus den Typings).
2. Demo-Komponente in `src/app/demos/` schreiben und in `registry.ts` eintragen.
3. Optional `demo.marble: true` und einen `MarbleController` bereitstellen (siehe `debounce.demo.ts`).

## Zeitstrahl (Marble-Diagramm)

Der Zeitstrahl zeigt keine nachgebaute Simulation, sondern zeichnet die **echten** Änderungen der Demo-Signals auf
(`MarbleRecorder`: Eingaben aus den Event-Handlern, Ausgaben per `effect`). Wiedergabe, Pause, Schritt vor/zurück und
Tempo arbeiten deterministisch auf dieser Aufzeichnung. Im Szenario-Editor lassen sich Zeitpunkte und Werte ändern;
„Ausführen“ spielt die Eingaben in Echtzeit gegen die echten Signals ab und zeichnet die tatsächliche Ausgabe neu auf.
Vorhanden für `computed` (zwei Eingaben), `debounce` (Signal Forms), `debounceSignal`, `throttleSignal` und `timerSignal`.

## Deployment (https://krocon.de/angular-signals/)

```bash
npm run build:prod
```

- Baut mit `baseHref: /angular-signals/` (nur in der Produktions-Konfiguration; `npm start` / `ng serve` läuft weiter unter `/`).
- Hochladen: den **Inhalt** von `dist/angular-signals/browser/` nach `/angular-signals/` auf dem Webspace (also `index.html`, `404.html`, `.htaccess`, `brand/`, `*.js`, `*.css` direkt in diesen Ordner). Die versteckte Datei `.htaccess` mit hochladen.
- Deep Links wie `/angular-signals/signal/debounceSignal` funktionieren auf Apache über `.htaccess` (aus `public/`, braucht `mod_rewrite`): Alles, was keine Datei oder kein Ordner ist, bekommt `index.html`. Ohne `mod_rewrite` greift `ErrorDocument 404` mit `404.html` (eine Kopie von `index.html`, die `build:prod` anlegt) – die Seite lädt dann auch, aber mit HTTP-Status 404.
- nginx statt Apache:

  ```nginx
  location /angular-signals/ {
    try_files $uri $uri/ /angular-signals/index.html;
  }
  ```

- Liegt die Seite einmal unter einem anderen Pfad, `baseHref` in `angular.json` sowie `RewriteBase` und die Pfade in `public/.htaccess` anpassen.

## Quellen

Alle API-Angaben stammen aus den Typings bzw. der `package.json` von `@angular/core 22.3.3`,
`@angular/forms 22.3.3` (`@angular/forms/signals` & `@angular/forms/signals/compat`) und
`@ddtmm/angular-signal-generators 4.2.0`. Standardwerte, die nur im Quellcode stehen (z. B. Spring/Tween-Defaults), sind als „laut Quellcode“ markiert.
