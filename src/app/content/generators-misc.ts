import { SignalEntry } from '../core/models';
import { gen } from './gen-helper';

export const MISC_ENTRIES: SignalEntry[] = [
  gen({
    id: 'localStorageSignal',
    name: 'localStorageSignal',
    category: 'storage',
    useCases: ['persistence'],
    concepts: ['writable'],
    tags: ['localstorage', 'persistenz', 'speichern', 'json'],
    summary: 'Ein schreibbares Signal, dessen Wert in `localStorage` gespeichert und beim nächsten Laden wiederhergestellt wird.',
    purpose: [
      'Beim Erzeugen wird unter `key` nachgesehen: Gibt es einen gespeicherten Wert, wird er statt `initialValue` verwendet. Jede Änderung wird als JSON gespeichert.',
      'Mit `replacer`/`reviver` passt du die Serialisierung an (z. B. für `Date`).',
    ],
    signatures: [{ code: 'declare function localStorageSignal<T>(initialValue: T, key: string, options?: WebStorageOptions<T>): WritableSignal<T>;' }],
    params: [
      { name: 'initialValue', type: 'T', description: 'Wert, falls nichts gespeichert ist.' },
      { name: 'key', type: 'string', description: 'Schlüssel in localStorage – eindeutig wählen.' },
      { name: 'options.replacer / reviver', type: 'Function', description: 'Für JSON.stringify / JSON.parse.', optional: true },
    ],
    returns: { type: 'WritableSignal<T>', description: 'Normales WritableSignal.' },
    inputs: [{ name: 'note.set()', type: 'string', description: 'Neuer Text.' }],
    outputs: [{ name: 'note()', type: 'string', description: 'Wert, auch nach Neuladen.' }],
    whenUseful: ['Einstellungen, Entwürfe, zuletzt gewählte Filter. Diese Seite speichert Favoriten und Verlauf genau so.'],
    onChange: 'Ein `set` aktualisiert den Signal-Wert und schreibt ihn in localStorage.',
    pitfalls: ['Nur JSON-serialisierbare Werte ohne eigenen `replacer`/`reviver`.', 'Laut Doku wird eine gemeinsame Map verwendet, wenn Web Storage nicht unterstützt wird.'],
    related: ['sessionStorageSignal', 'storageSignal', 'effect'],
    code: {
      ts: `import { Component } from '@angular/core';
import { localStorageSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-note', templateUrl: './note.html' })
export class Note {
  readonly note = localStorageSignal('Hallo Signals!', 'demo-note');
}`,
      html: `<textarea [value]="note()" (input)="note.set($any($event.target).value)"></textarea>
<p>Lade die Seite neu – der Text bleibt.</p>`,
    },
    demo: {},
  }),
  gen({
    id: 'sessionStorageSignal',
    name: 'sessionStorageSignal',
    category: 'storage',
    useCases: ['persistence'],
    concepts: ['writable'],
    tags: ['sessionstorage', 'tab', 'persistenz'],
    summary: 'Wie `localStorageSignal`, aber mit `sessionStorage`: Der Wert lebt so lange wie der Tab.',
    purpose: ['Gleiche API wie `localStorageSignal`. Der Wert überlebt ein Neuladen, aber nicht das Schließen des Tabs.'],
    signatures: [{ code: 'declare function sessionStorageSignal<T>(initialValue: T, key: string, options?: WebStorageOptions<T>): WritableSignal<T>;' }],
    params: [
      { name: 'initialValue', type: 'T', description: 'Wert, falls nichts gespeichert ist.' },
      { name: 'key', type: 'string', description: 'Schlüssel in sessionStorage.' },
    ],
    returns: { type: 'WritableSignal<T>', description: 'Normales WritableSignal.' },
    inputs: [{ name: 'visits.update()', type: 'number', description: 'Zähler erhöhen.' }],
    outputs: [{ name: 'visits()', type: 'number', description: 'Zählerstand dieser Sitzung.' }],
    whenUseful: ['Wizard-Fortschritt, temporäre Filter, Scroll-Positionen pro Tab.'],
    onChange: 'Jedes `set` schreibt den neuen Wert in sessionStorage.',
    pitfalls: ['Ein neuer Tab startet leer – auch für dieselbe Seite.'],
    related: ['localStorageSignal', 'storageSignal'],
    code: {
      ts: `import { Component } from '@angular/core';
import { sessionStorageSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-visits', templateUrl: './visits.html' })
export class Visits {
  readonly visits = sessionStorageSignal(0, 'demo-visits');
}`,
      html: `<button (click)="visits.update(v => v + 1)">Zähler: {{ visits() }}</button>`,
    },
    demo: {},
  }),
  gen({
    id: 'storageSignal',
    name: 'storageSignal',
    category: 'storage',
    useCases: ['persistence'],
    concepts: ['writable'],
    tags: ['storage', 'provider', 'map', 'eigener speicher'],
    summary: 'Synchronisiert ein Signal mit einem beliebigen Speicher, der `get(key)` und `set(key, value)` anbietet.',
    purpose: [
      'Grundlage der Web-Storage-Varianten. Der `storageProvider` muss nur `get` und `set` implementieren – eine `Map` genügt.',
      'Laut Doku sind `localStorageSignal` und `sessionStorageSignal` meist die bessere Wahl.',
    ],
    signatures: [{ code: 'declare function storageSignal<T>(initialValue: T, key: string, storageProvider: StorageSignalStore<T>, options?: CreateSignalOptions<T>): WritableSignal<T>;' }],
    params: [
      { name: 'initialValue', type: 'T', description: 'Wert, falls der Store nichts liefert.' },
      { name: 'key', type: 'string', description: 'Schlüssel im Store.' },
      { name: 'storageProvider', type: 'StorageSignalStore<T>', description: 'Objekt mit `get(key)` und `set(key, value)`.' },
    ],
    returns: { type: 'WritableSignal<T>', description: 'Normales WritableSignal.' },
    inputs: [{ name: 'first.set()', type: 'number', description: 'Wert über das erste Signal setzen.' }],
    outputs: [{ name: 'Store-Inhalt', type: 'Map', description: 'Was im Provider liegt.' }],
    whenUseful: ['IndexedDB-Wrapper, Cookies, Tests mit In-Memory-Store.'],
    onChange: 'Ein `set` schreibt in den Provider. Ein *später* mit demselben Key erzeugtes Signal startet mit diesem Wert.',
    pitfalls: ['Zwei gleichzeitig lebende Signals mit demselben Key synchronisieren sich nicht gegenseitig – nur der Startwert wird geteilt.'],
    related: ['localStorageSignal', 'sessionStorageSignal'],
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { storageSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-store', templateUrl: './store.html' })
export class Store {
  readonly provider = new Map<string, number>();
  readonly first = storageSignal(1, 'shared', this.provider);
  readonly second = signal<number | null>(null);

  createSecond() {
    // liest den Startwert aus dem Store
    this.second.set(storageSignal(1, 'shared', this.provider)());
  }
}`,
      html: `<button (click)="first.update(v => v + 1)">first: {{ first() }}</button>
<button (click)="createSecond()">Zweites Signal erzeugen</button>
<p>Startwert des zweiten Signals: {{ second() }}</p>`,
    },
    demo: {},
  }),
  gen({
    id: 'asyncSignal',
    name: 'asyncSignal',
    category: 'interop',
    useCases: ['async-data'],
    concepts: ['async', 'transformed', 'rxjs'],
    tags: ['promise', 'observable', 'async', 'switch'],
    summary: 'Ein Signal, das den letzten Wert einer austauschbaren Promise- oder Observable-Quelle enthält.',
    purpose: [
      'Du setzt nicht den Wert, sondern die *Quelle* (`set(promise)` oder `set(observable$)`). Der Signal-Wert ist der zuletzt von der aktuellen Quelle gelieferte Wert.',
      'Alternativ wird die Quelle über ein Signal bzw. eine Funktion bestimmt – dann ist das Ergebnis nur lesbar.',
    ],
    signatures: [
      { code: `declare function asyncSignal<T>(valueSource: AsyncSource<T>, options: AsyncSignalOptions<T> & ({
    defaultValue: T;
    requireSync?: false;
} | {
    defaultValue?: undefined;
    requireSync: true;
})): AsyncSignal<T>;` },
      { label: 'Quelle aus Signal/Funktion', code: `declare function asyncSignal<T>(valueSource: Signal<AsyncSource<T>> | (() => AsyncSource<T>), options?: AsyncSignalOptions<T | undefined> & {
    defaultValue?: undefined;
    requireSync?: false;
}): Signal<T | undefined>;` },
    ],
    params: [
      { name: 'valueSource', type: 'AsyncSource<T> | Signal<AsyncSource<T>>', description: 'Promise oder Subscribable bzw. Signal davon.' },
      { name: 'options.defaultValue', type: 'T', description: 'Wert vor der ersten Emission.', optional: true },
      { name: 'options.requireSync', type: 'boolean', description: 'Erste Emission muss synchron erfolgen.', optional: true },
    ],
    returns: { type: 'AsyncSignal<T>', description: '`TransformedSignal<AsyncSource<T>, T>`: setzt Quellen, liefert Werte.' },
    inputs: [{ name: 'quote.set(promise)', type: 'Promise<string>', description: 'Neue asynchrone Quelle.' }],
    outputs: [{ name: 'quote()', type: 'string', description: 'Zuletzt aufgelöster Wert.' }],
    whenUseful: ['Austauschbare Datenquellen, z. B. je nach Auswahl ein anderes Observable.'],
    onChange: 'Eine neue Quelle ersetzt die alte; deren spätere Werte werden ignoriert. Sobald die neue Quelle liefert, wird der Wert gesetzt.',
    pitfalls: ['Ohne `defaultValue` ist der Wert zunächst `undefined`.'],
    comparison: [{ kind: 'rxjs', title: 'switchAll', text: 'Vergleichbar mit einem Subject aus Observables plus `switchAll()`.' }],
    related: ['toSignal', 'resource', 'resourceRefToPromise'],
    code: {
      ts: `import { Component } from '@angular/core';
import { asyncSignal } from '@ddtmm/angular-signal-generators';

const delay = <T>(value: T, ms: number) => new Promise<T>(r => setTimeout(() => r(value), ms));

@Component({ selector: 'app-quote', templateUrl: './quote.html' })
export class Quote {
  readonly quote = asyncSignal(delay('Erster Wert', 300), { defaultValue: '…' });

  loadSlow() { this.quote.set(delay('Langsam (2 s)', 2000)); }
  loadFast() { this.quote.set(delay('Schnell (300 ms)', 300)); }
}`,
      html: `<button (click)="loadSlow()">Langsame Quelle</button>
<button (click)="loadFast()">Schnelle Quelle</button>
<p>{{ quote() }}</p>`,
    },
    demo: {},
  }),
  gen({
    id: 'resourceRefToPromise',
    name: 'resourceRefToPromise',
    category: 'interop',
    useCases: ['async-data'],
    concepts: ['async', 'injection-context'],
    tags: ['resource', 'promise', 'await', 'httpResource'],
    summary: 'Wartet, bis eine `resource` fertig geladen hat, und liefert den Wert als Promise.',
    purpose: [
      'Praktisch, wenn imperativer Code (z. B. ein Klick-Handler) auf das Ergebnis einer `resource` oder `httpResource` warten muss.',
      'Laut Doku: sofortige Auflösung, wenn bereits geladen; sofortige Ablehnung bei bestehendem Fehler.',
    ],
    signatures: [{ code: 'declare function resourceRefToPromise<TResource extends ResourceRef<unknown>>(resource: TResource, injector?: Injector): Promise<ResourceRefValue<TResource>>;' }],
    params: [
      { name: 'resource', type: 'ResourceRef<unknown>', description: 'Die Ressource.' },
      { name: 'injector', type: 'Injector', description: 'Für den internen Effekt, falls außerhalb des Injection Context.', optional: true },
    ],
    returns: { type: 'Promise<ResourceRefValue<TResource>>', description: 'Löst mit dem Wert auf oder lehnt mit dem Fehler ab.' },
    inputs: [{ name: 'id', type: 'WritableSignal<number>', description: 'Parameter der Ressource.' }],
    outputs: [{ name: 'Promise-Ergebnis', type: 'string', description: 'Im Protokoll angezeigt.' }],
    whenUseful: ['Imperative Abläufe: „Nach dem Laden scrollen“, Tests, Guards.'],
    onChange: 'Ein interner Effekt beobachtet Status und Fehler der Ressource und löst das Promise auf, sobald sie nicht mehr lädt.',
    pitfalls: ['Außerhalb eines Injection Context muss ein `injector` übergeben werden.'],
    related: ['resource', 'asyncSignal'],
    code: {
      ts: `import { Component, Injector, inject, resource, signal } from '@angular/core';
import { resourceRefToPromise } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-await', templateUrl: './await.html' })
export class AwaitResource {
  private readonly injector = inject(Injector);
  readonly id = signal(1);
  readonly item = resource({
    params: () => this.id(),
    loader: ({ params }) => new Promise<string>(r => setTimeout(() => r(\`Item #\${params}\`), 1200)),
  });

  async next() {
    this.id.update(i => i + 1);
    const value = await resourceRefToPromise(this.item, this.injector);
    console.log('geladen:', value);
  }
}`,
      html: `<button (click)="next()">Nächstes Item laden und abwarten</button>
<p>Status: {{ item.status() }}</p>`,
    },
    demo: {},
  }),
  gen({
    id: 'signalToIterator',
    name: 'signalToIterator',
    category: 'effects',
    useCases: ['async-data', 'side-effects'],
    concepts: ['async', 'injection-context'],
    tags: ['iterator', 'for await', 'async iterable'],
    summary: 'Macht ein Signal mit `for await … of` durchlaufbar: jeder neue Wert ist ein Schleifendurchlauf.',
    purpose: ['`signalToIterator(source)` liefert einen `AsyncIterableIterator`, der den aktuellen und danach jeden neuen Wert liefert.'],
    signatures: [{ code: 'declare function signalToIterator<T>(source: Signal<T>, options?: SignalToIteratorOptions): Required<AsyncIterableIterator<T>>;' }],
    params: [
      { name: 'source', type: 'Signal<T>', description: 'Das Signal.' },
      { name: 'options.injector', type: 'Injector', description: 'Außerhalb des Injection Context.', optional: true },
    ],
    returns: { type: 'Required<AsyncIterableIterator<T>>', description: 'Asynchroner Iterator inklusive `return()`.' },
    inputs: [{ name: 'step', type: 'WritableSignal<number>', description: 'Wert, der sich ändert.' }],
    outputs: [{ name: 'Schleifendurchläufe', type: 'string[]', description: 'Protokoll der `for await`-Schleife.' }],
    whenUseful: ['Sequenzielle asynchrone Abläufe, die auf Zustandsänderungen warten (Wizards, Animationsketten).'],
    onChange: 'Jeder neue (von Angular beobachtete) Wert lässt die wartende `for await`-Schleife einen Durchlauf machen.',
    pitfalls: ['Wie bei Effekten können schnell aufeinanderfolgende synchrone Änderungen zusammengefasst werden.', 'Die Schleife mit `break` oder `iterator.return()` beenden.'],
    related: ['toObservable', 'effect'],
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { signalToIterator } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-loop', templateUrl: './loop.html' })
export class Loop {
  readonly step = signal(0);
  readonly log = signal<string[]>([]);
  private readonly iterator = signalToIterator(this.step);

  constructor() { this.consume(); }

  private async consume() {
    for await (const value of this.iterator) {
      this.log.update(l => [...l, \`Durchlauf mit \${value}\`]);
    }
  }
}`,
      html: `<button (click)="step.update(s => s + 1)">Wert erhöhen ({{ step() }})</button>
@for (line of log(); track $index) { <div>{{ line }}</div> }`,
    },
    demo: {},
  }),
  gen({
    id: 'gatedEffect',
    name: 'gatedEffect',
    category: 'effects',
    useCases: ['side-effects'],
    concepts: ['effect', 'injection-context'],
    tags: ['effect', 'filter', 'start', 'until', 'times'],
    summary: 'Ein `effect` mit Torbedingungen: erst ab `start`, nur bei `filter`, höchstens `times` Mal, bis `until`.',
    purpose: [
      '`gatedEffect` erweitert `effect` um Bedingungen. Laut Doku beendet er sich nach `times` Läufen oder sobald `until` true liefert – und räumt sich dann selbst auf.',
      '`start` wird geprüft, bis es einmal true war; `filter` verhindert einzelne Läufe.',
    ],
    signatures: [{ code: 'declare function gatedEffect(effectFn: (onCleanup: EffectCleanupRegisterFn) => void, options?: GatedEffectOptions): EffectRef;' }],
    params: [
      { name: 'effectFn', type: '(onCleanup) => void', description: 'Die Effekt-Funktion.' },
      { name: 'options.start', type: '() => boolean', description: 'Bis zum ersten true wird nicht ausgeführt.', optional: true },
      { name: 'options.filter', type: '() => boolean', description: 'false verhindert einen Lauf.', optional: true },
      { name: 'options.times', type: 'number', description: 'Maximale Anzahl Läufe.', optional: true },
      { name: 'options.until', type: '() => boolean', description: 'true beendet den Effekt.', optional: true },
    ],
    returns: { type: 'EffectRef', description: 'Wie bei `effect`.' },
    inputs: [{ name: 'value', type: 'WritableSignal<number>', description: 'Signal, auf das der Effekt reagiert.' }, { name: 'enabled', type: 'WritableSignal<boolean>', description: 'Start-Bedingung.' }],
    outputs: [{ name: 'Effekt-Läufe', type: 'string[]', description: 'Protokoll.' }],
    whenUseful: ['„Einmal ausführen, sobald Daten da sind“.', 'Effekte, die nach einer Bedingung enden sollen.'],
    onChange: 'Bei jeder Änderung prüft der Effekt zuerst die Torbedingungen. Läufe, die `filter`/`start` blockieren, zählen nicht zu `times`.',
    pitfalls: ['Auch die Bedingungen lesen Signals und werden damit Abhängigkeiten.'],
    related: ['effect', 'untracked'],
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { gatedEffect } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-gated', templateUrl: './gated.html' })
export class Gated {
  readonly value = signal(0);
  readonly enabled = signal(false);
  readonly log = signal<string[]>([]);

  constructor() {
    gatedEffect(() => {
      const v = this.value();
      this.log.update(l => [...l, \`Lauf mit \${v}\`]);
    }, {
      start: () => this.enabled(),
      filter: () => this.value() % 2 === 0,
      times: 3,
    });
  }
}`,
      html: `<button (click)="enabled.set(true)">Start freigeben</button>
<button (click)="value.update(v => v + 1)">Wert: {{ value() }}</button>`,
    },
    demo: {},
  }),
  gen({
    id: 'inspect',
    name: 'inspect',
    category: 'effects',
    useCases: ['debugging'],
    concepts: ['effect', 'injection-context'],
    tags: ['debug', 'logging', 'devmode', 'reporter'],
    summary: 'Meldet bei jeder Änderung den vollständig aufgelösten Zustand eines Signals oder einer Struktur mit Signals.',
    purpose: [
      '`inspect(subject)` verwendet intern `nestSignal` und gibt das Ergebnis standardmäßig per `console.log` aus. Mit `reporter` leitest du die Ausgabe um.',
      'Laut Doku läuft `inspect` standardmäßig nur im Dev-Mode (`runInProdMode` ändert das).',
    ],
    signatures: [{ code: 'declare function inspect<T>(subject: T, options?: InspectOptions<T>): void;' }],
    params: [
      { name: 'subject', type: 'T', description: 'Signal, Objekt oder Array mit Signals.' },
      { name: 'options.reporter', type: '(value) => void', description: 'Eigene Ausgabe statt console.log.', optional: true },
      { name: 'options.skipInitial', type: 'boolean', description: 'Ersten Wert nicht melden.', optional: true },
      { name: 'options.runInProdMode', type: 'boolean', description: 'Auch im Prod-Mode ausführen.', optional: true },
    ],
    returns: { type: 'void', description: 'Kein Rückgabewert.' },
    inputs: [{ name: 'x, y', type: 'WritableSignal<number>', description: 'Signals in einer Struktur.' }],
    outputs: [{ name: 'Reporter-Ausgaben', type: 'string[]', description: 'Hier im Panel statt Konsole.' }],
    whenUseful: ['Schnelles Debugging von Signal-Strukturen ohne eigenen Effekt.'],
    onChange: 'Jede Änderung eines enthaltenen Signals ruft den Reporter mit dem aufgelösten Gesamtwert auf.',
    pitfalls: ['Im Produktions-Build (ohne `runInProdMode`) passiert nichts – die Demo setzt deshalb `runInProdMode: true`.'],
    related: ['nestSignal', 'effect'],
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { inspect } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-inspect', templateUrl: './inspect.html' })
export class Inspect {
  readonly x = signal(1);
  readonly y = signal(2);
  readonly reports = signal<string[]>([]);

  constructor() {
    inspect({ point: { x: this.x, y: this.y } }, {
      reporter: v => this.reports.update(r => [...r, JSON.stringify(v)]),
      runInProdMode: true,
    });
  }
}`,
      html: `<button (click)="x.update(v => v + 1)">x++</button>
<button (click)="y.update(v => v + 1)">y++</button>
@for (r of reports(); track $index) { <code>{{ r }}</code> }`,
    },
    demo: {},
  }),
];
