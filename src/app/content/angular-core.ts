import { SignalEntry } from '../core/models';
import { NG_DOCS, angularCompat } from './compat';

export const ANGULAR_CORE_ENTRIES: SignalEntry[] = [
  {
    id: 'signal',
    name: 'signal',
    source: 'angular',
    importPath: '@angular/core',
    category: 'core',
    useCases: ['user-input', 'derived-state'],
    concepts: ['writable'],
    tags: ['state', 'set', 'update', 'basis'],
    summary: 'Ein schreibbarer Wert, der alle Leser automatisch benachrichtigt, sobald er sich ändert.',
    purpose: [
      '`signal()` ist das Fundament: Es hält einen Wert, den du mit `set()` ersetzt oder mit `update()` aus dem bisherigen Wert berechnest.',
      'Wer das Signal liest – ein Template, ein `computed` oder ein `effect` –, wird als Abhängigkeit registriert und bei der nächsten Änderung neu ausgewertet.',
    ],
    signatures: [
      { code: 'declare function signal<T>(initialValue: T, options?: CreateSignalOptions<T>): WritableSignal<T>;' },
    ],
    params: [
      { name: 'initialValue', type: 'T', description: 'Startwert des Signals.' },
      { name: 'options.equal', type: 'ValueEqualityFn<T>', description: 'Vergleichsfunktion, die festlegt, wann ein neuer Wert als „gleich“ gilt.', optional: true },
      { name: 'options.debugName', type: 'string', description: 'Name für die Anzeige in den Angular DevTools.', optional: true },
    ],
    returns: { type: 'WritableSignal<T>', description: 'Aufrufbar zum Lesen; `set`, `update` und `asReadonly` zum Schreiben bzw. Weitergeben.' },
    inputs: [{ name: 'set(value) / update(fn)', type: 'T', description: 'Neuer Wert oder Funktion vom alten zum neuen Wert.' }],
    outputs: [{ name: 'count()', type: 'number', description: 'Aktueller Wert.' }],
    whenUseful: [
      'Lokaler UI-Zustand einer Komponente: Zähler, offene Panels, Formularwerte.',
      'Als Quelle für abgeleitete Werte (`computed`) und Utilities wie `debounceSignal`.',
    ],
    onChange: 'Bei `set`/`update` wird der Wert sofort ersetzt. Ist er laut `equal` gleich dem alten, passiert nichts. Sonst werden abhängige `computed` als veraltet markiert und Effekte bzw. das Template für die nächste Ausführung eingeplant.',
    pitfalls: [
      'Objekte und Arrays nicht in-place verändern: Mit derselben Referenz erkennt der Standardvergleich (`Object.is`) keine Änderung. Immer eine neue Referenz setzen.',
      'Ein Signal ohne Klammern im Template (`{{ count }}`) zeigt die Funktion, nicht den Wert.',
    ],
    comparison: [
      {
        kind: 'rxjs',
        title: 'BehaviorSubject',
        text: 'Ein `BehaviorSubject` hält ebenfalls einen aktuellen Wert, braucht aber eine Subscription und manuelles Aufräumen. Ein Signal wird synchron gelesen und benötigt kein Abo.',
        code: "const count$ = new BehaviorSubject(0);\ncount$.next(count$.value + 1);",
      },
    ],
    related: ['computed', 'effect', 'linkedSignal', 'historySignal'],
    links: [NG_DOCS.signals],
    compatibility: angularCompat('`signal` ist in der verwendeten Version ohne Preview- oder Experimental-Tag deklariert.'),
    code: {
      ts: `import { Component, signal } from '@angular/core';

@Component({ selector: 'app-counter', templateUrl: './counter.html' })
export class Counter {
  readonly count = signal(0);

  increment() {
    this.count.update(n => n + 1);
  }

  reset() {
    this.count.set(0);
  }
}`,
      html: `<p>Wert: {{ count() }}</p>
<button (click)="increment()">+1</button>
<button (click)="reset()">Zurücksetzen</button>`,
    },
    demo: { flow: true },
  },
  {
    id: 'computed',
    name: 'computed',
    source: 'angular',
    importPath: '@angular/core',
    category: 'core',
    useCases: ['derived-state'],
    concepts: ['derived', 'readonly'],
    tags: ['ableiten', 'memo', 'lazy', 'combineLatest'],
    summary: 'Leitet einen nur lesbaren Wert aus anderen Signals ab und berechnet ihn nur bei Bedarf neu.',
    purpose: [
      '`computed()` beschreibt einen Wert als Funktion anderer Signals. Angular merkt sich, welche Signals beim Berechnen gelesen wurden.',
      'Das Ergebnis wird zwischengespeichert und erst neu berechnet, wenn eine Abhängigkeit sich geändert hat und der Wert gelesen wird.',
    ],
    signatures: [
      { code: 'declare function computed<T>(computation: () => T, options?: CreateComputedOptions<T>): Signal<T>;' },
    ],
    params: [
      { name: 'computation', type: '() => T', description: 'Berechnung; alle darin gelesenen Signals werden zu Abhängigkeiten.' },
      { name: 'options.equal', type: 'ValueEqualityFn<T>', description: 'Vergleich, ab wann ein neu berechneter Wert als Änderung gilt.', optional: true },
      { name: 'options.debugName', type: 'string', description: 'Name für die DevTools.', optional: true },
    ],
    returns: { type: 'Signal<T>', description: 'Nur lesbares Signal mit dem berechneten Wert.' },
    inputs: [
      { name: 'price', type: 'WritableSignal<number>', description: 'Stückpreis.' },
      { name: 'quantity', type: 'WritableSignal<number>', description: 'Menge.' },
    ],
    outputs: [{ name: 'total()', type: 'number', description: 'price × quantity.' }],
    whenUseful: [
      'Summen, gefilterte Listen, formatierte Texte – alles, was sich vollständig aus anderem Zustand ergibt.',
      'Statt Werte doppelt zu speichern und manuell synchron zu halten.',
    ],
    onChange: 'Ändert sich `price` oder `quantity`, wird `total` als veraltet markiert. Die Berechnung läuft erst beim nächsten Lesen – z. B. wenn das Template rendert – und genau einmal, egal wie viele Eingaben sich geändert haben.',
    pitfalls: [
      'Keine Seiteneffekte im `computed` (HTTP, DOM, `set` auf andere Signals). Dafür ist `effect` da.',
      'Nur Signals, die bei der *letzten* Ausführung gelesen wurden, sind Abhängigkeiten. Ein Signal hinter einer `if`-Abfrage wird erst verfolgt, wenn der Zweig erreicht wird.',
    ],
    comparison: [
      {
        kind: 'rxjs',
        title: 'combineLatest + map',
        text: 'Entspricht konzeptionell `combineLatest([a$, b$]).pipe(map(...))`, aber synchron, ohne Subscription und ohne Startwert-Problem.',
        code: 'const total$ = combineLatest([price$, quantity$]).pipe(\n  map(([p, q]) => p * q)\n);',
      },
    ],
    related: ['signal', 'linkedSignal', 'mapSignal', 'effect'],
    links: [NG_DOCS.signals],
    compatibility: angularCompat('`computed` ist in der verwendeten Version ohne Preview- oder Experimental-Tag deklariert.'),
    code: {
      ts: `import { Component, computed, signal } from '@angular/core';

@Component({ selector: 'app-cart-line', templateUrl: './cart-line.html' })
export class CartLine {
  readonly price = signal(4);
  readonly quantity = signal(2);
  readonly total = computed(() => this.price() * this.quantity());
}`,
      html: `<label>Preis <input type="number" [value]="price()" (input)="price.set(+$any($event.target).value)"></label>
<label>Menge <input type="number" [value]="quantity()" (input)="quantity.set(+$any($event.target).value)"></label>
<output>Summe: {{ total() }}</output>`,
    },
    demo: { flow: true, marble: true },
  },
  {
    id: 'effect',
    name: 'effect',
    source: 'angular',
    importPath: '@angular/core',
    category: 'core',
    useCases: ['side-effects'],
    concepts: ['effect', 'injection-context'],
    tags: ['seiteneffekt', 'cleanup', 'logging', 'sync'],
    summary: 'Führt Code aus, sobald sich gelesene Signals ändern – für Seiteneffekte außerhalb des Signal-Graphen.',
    purpose: [
      'Ein `effect` liest Signals und führt danach etwas aus, das *nicht* wieder ein Signal-Wert ist: Logging, `localStorage`, Canvas zeichnen, eine Bibliothek ansteuern.',
      'Über `onCleanup` registrierst du Aufräumarbeiten, die vor dem nächsten Lauf und beim Zerstören ausgeführt werden.',
    ],
    signatures: [
      { code: 'declare function effect(effectFn: (onCleanup: EffectCleanupRegisterFn) => void, options?: CreateEffectOptions): EffectRef;' },
    ],
    params: [
      { name: 'effectFn', type: '(onCleanup) => void', description: 'Effekt-Funktion. Alle darin gelesenen Signals werden verfolgt.' },
      { name: 'options', type: 'CreateEffectOptions', description: 'Unter anderem `injector`, falls außerhalb eines Injection Context erzeugt.', optional: true },
    ],
    returns: { type: 'EffectRef', description: 'Referenz mit `destroy()`, um den Effekt vorzeitig zu beenden.' },
    inputs: [{ name: 'query', type: 'WritableSignal<string>', description: 'Signal, das im Effekt gelesen wird.' }],
    outputs: [{ name: 'Log-Einträge', type: 'Seiteneffekt', description: 'Jeder Lauf schreibt einen Eintrag ins Protokoll.' }],
    whenUseful: [
      'Synchronisieren mit Nicht-Signal-APIs: `localStorage`, `document.title`, Charts, Analytics.',
      'Debug-Logging während der Entwicklung.',
    ],
    onChange: 'Der Effekt wird nicht sofort ausgeführt, sondern eingeplant. Komponenten-Effekte laufen während der Change Detection vor dem Prüfen der Komponente. Mehrere Änderungen bis dahin führen zu *einem* Lauf mit dem letzten Wert.',
    pitfalls: [
      'Kein Ersatz für `computed`: Werte, die sich aus Signals ergeben, sollten abgeleitet statt per `effect` in ein anderes Signal kopiert werden.',
      '`effect()` braucht einen Injection Context (Konstruktor, Feld-Initialisierer) oder die Option `injector`.',
      'Zwischenwerte gehen verloren, wenn sich ein Signal mehrfach ändert, bevor der Effekt läuft.',
    ],
    comparison: [
      {
        kind: 'rxjs',
        title: 'subscribe / tap',
        text: 'Vergleichbar mit einem `subscribe` auf ein kombiniertes Observable – aber Abhängigkeiten werden automatisch erkannt und Aufräumen übernimmt Angular.',
      },
    ],
    related: ['untracked', 'gatedEffect', 'inspect', 'computed'],
    links: [NG_DOCS.effect],
    compatibility: angularCompat('`effect` trägt in den Typings den Tag `@publicApi 20.0`.'),
    code: {
      ts: `import { Component, effect, signal } from '@angular/core';

@Component({ selector: 'app-search-log', templateUrl: './search-log.html' })
export class SearchLog {
  readonly query = signal('');
  readonly log = signal<string[]>([]);

  constructor() {
    effect(onCleanup => {
      const q = this.query();
      this.log.update(l => [...l, \`Effekt läuft: "\${q}"\`]);
      onCleanup(() => console.log('Aufräumen vor dem nächsten Lauf'));
    });
  }
}`,
      html: `<input [value]="query()" (input)="query.set($any($event.target).value)">
@for (line of log(); track $index) {
  <div>{{ line }}</div>
}`,
    },
    demo: { flow: true },
  },
  {
    id: 'linkedSignal',
    name: 'linkedSignal',
    source: 'angular',
    importPath: '@angular/core',
    category: 'core',
    useCases: ['derived-state', 'user-input'],
    concepts: ['writable', 'derived'],
    tags: ['reset', 'auswahl', 'abhängig', 'previous'],
    summary: 'Ein schreibbares Signal, das bei Änderungen seiner Quelle automatisch neu initialisiert wird.',
    purpose: [
      '`linkedSignal` verhält sich wie ein `computed`, das du zusätzlich mit `set()` überschreiben kannst. Ändert sich die Quelle, wird der Wert neu berechnet und die manuelle Änderung verworfen.',
      'Mit der Langform (`source` + `computation`) bekommst du den vorherigen Wert und kannst z. B. eine gültige Auswahl beibehalten.',
    ],
    signatures: [
      { label: 'Kurzform', code: `declare function linkedSignal<D>(computation: () => D, options?: {
    equal?: ValueEqualityFn<NoInfer<D>>;
    debugName?: string;
    set?: (value: NoInfer<D>, rawSet: (value: NoInfer<D>) => void) => void;
}): WritableSignal<D>;` },
      { label: 'Langform mit Quelle und vorherigem Wert', code: `declare function linkedSignal<S, D>(options: {
    source: () => S;
    computation: (source: NoInfer<S>, previous?: {
        source: NoInfer<S>;
        value: NoInfer<D>;
    }) => D;
    equal?: ValueEqualityFn<NoInfer<D>>;
    debugName?: string;
    set?: (value: NoInfer<D>, rawSet: (value: NoInfer<D>) => void) => void;
}): WritableSignal<D>;` },
    ],
    params: [
      { name: 'computation', type: '() => D', description: 'Kurzform: berechnet den Wert aus anderen Signals.' },
      { name: 'options.source', type: '() => S', description: 'Langform: die Quelle, deren Änderung eine Neuberechnung auslöst.' },
      { name: 'options.computation', type: '(source, previous?) => D', description: 'Langform: erhält Quellwert und optional vorherigen Zustand.' },
      { name: 'options.set', type: '(value, rawSet) => void', description: 'Optionaler Hook, der Schreibzugriffe abfängt.', optional: true },
    ],
    returns: { type: 'WritableSignal<D>', description: 'Schreibbares Signal, das bei Quelländerungen zurückgesetzt wird.' },
    inputs: [
      { name: 'options', type: 'WritableSignal<string[]>', description: 'Verfügbare Versandarten.' },
      { name: 'selected.set()', type: 'string', description: 'Manuelle Auswahl.' },
    ],
    outputs: [{ name: 'selected()', type: 'string', description: 'Aktuelle Auswahl – bleibt erhalten, solange sie gültig ist.' }],
    whenUseful: [
      'Auswahl in einer Liste, die bei neuen Optionen zurückgesetzt oder validiert werden muss.',
      'Formularfelder, die mit einem Vorschlagswert starten, aber editierbar bleiben.',
    ],
    onChange: 'Ändert sich die Quelle, ist der Wert beim nächsten Lesen neu berechnet – manuelle `set`-Werte werden überschrieben. Ein `set` dazwischen gilt nur bis zur nächsten Quelländerung.',
    pitfalls: [
      'Ohne Langform geht die Nutzerauswahl bei *jeder* Quelländerung verloren – auch wenn sie noch gültig wäre.',
      'Nicht als Ersatz für `effect` + `set` verwenden, um zwei unabhängige Zustände zu synchronisieren.',
    ],
    comparison: [
      {
        kind: 'angular',
        title: 'computed + signal + effect',
        text: 'Früher wurde das oft mit einem `signal` plus `effect` gelöst, das bei Quelländerung zurücksetzt. `linkedSignal` macht das ohne Effekt und ohne Zwischenzustand.',
      },
    ],
    related: ['computed', 'signal', 'mapSignal'],
    links: [NG_DOCS.linked],
    compatibility: angularCompat('`linkedSignal` trägt in den Typings den Tag `@publicApi 20.0`.'),
    code: {
      ts: `import { Component, linkedSignal, signal } from '@angular/core';

@Component({ selector: 'app-shipping', templateUrl: './shipping.html' })
export class Shipping {
  readonly options = signal(['Standard', 'Express', 'Abholung']);

  readonly selected = linkedSignal<string[], string>({
    source: this.options,
    computation: (opts, previous) =>
      previous && opts.includes(previous.value) ? previous.value : opts[0],
  });
}`,
      html: `@for (opt of options(); track opt) {
  <button [class.active]="opt === selected()" (click)="selected.set(opt)">{{ opt }}</button>
}
<p>Auswahl: {{ selected() }}</p>`,
    },
    demo: { flow: true },
  },
  {
    id: 'untracked',
    name: 'untracked',
    source: 'angular',
    importPath: '@angular/core',
    category: 'core',
    useCases: ['side-effects'],
    concepts: ['effect'],
    tags: ['abhängigkeit', 'tracking', 'nicht reaktiv'],
    summary: 'Liest Signals, ohne sie als Abhängigkeit zu registrieren.',
    purpose: [
      '`untracked()` führt eine Funktion in einem nicht-reaktiven Kontext aus. Signals, die darin gelesen werden, lösen später keinen erneuten Lauf aus.',
      'Typisch in Effekten: Auf Signal A reagieren, aber den aktuellen Wert von B nur „mitnehmen“.',
    ],
    signatures: [{ code: 'declare function untracked<T>(nonReactiveReadsFn: () => T): T;' }],
    params: [{ name: 'nonReactiveReadsFn', type: '() => T', description: 'Funktion, deren Signal-Lesezugriffe nicht verfolgt werden.' }],
    returns: { type: 'T', description: 'Rückgabewert der Funktion.' },
    inputs: [
      { name: 'user', type: 'WritableSignal<string>', description: 'Wird verfolgt – Änderung löst den Effekt aus.' },
      { name: 'theme', type: 'WritableSignal<string>', description: 'Wird mit untracked gelesen – Änderung löst nichts aus.' },
    ],
    outputs: [{ name: 'Effekt-Läufe', type: 'number', description: 'Anzahl der Ausführungen.' }],
    whenUseful: [
      'Logging oder Analytics im Effekt, das zusätzliche Werte enthält, auf die nicht reagiert werden soll.',
      'Aufruf fremden Codes im Effekt, der intern Signals lesen könnte.',
    ],
    onChange: 'Nur Änderungen an verfolgten Signals planen den Effekt neu ein. Das mit `untracked` gelesene Signal wird beim nächsten Lauf aber mit seinem dann aktuellen Wert gelesen.',
    pitfalls: ['Wer zu viel in `untracked` packt, wundert sich, warum UI oder Effekte nicht aktualisieren.'],
    related: ['effect', 'computed'],
    links: [NG_DOCS.signals],
    compatibility: angularCompat('`untracked` ist in der verwendeten Version ohne Preview- oder Experimental-Tag deklariert.'),
    code: {
      ts: `import { Component, effect, signal, untracked } from '@angular/core';

@Component({ selector: 'app-greeter', templateUrl: './greeter.html' })
export class Greeter {
  readonly user = signal('Ada');
  readonly theme = signal('hell');
  readonly runs = signal<string[]>([]);

  constructor() {
    effect(() => {
      const user = this.user();                 // verfolgt
      const theme = untracked(() => this.theme()); // nicht verfolgt
      untracked(() => this.runs.update(r => [...r, \`\${user} · \${theme}\`]));
    });
  }
}`,
      html: `<input [value]="user()" (input)="user.set($any($event.target).value)">
<button (click)="theme.set(theme() === 'hell' ? 'dunkel' : 'hell')">Theme: {{ theme() }}</button>
<p>Effekt-Läufe: {{ runs().length }}</p>`,
    },
    demo: {},
  },
  {
    id: 'toSignal',
    name: 'toSignal',
    source: 'angular',
    importPath: '@angular/core/rxjs-interop',
    category: 'interop',
    useCases: ['async-data'],
    concepts: ['rxjs', 'readonly', 'injection-context'],
    tags: ['observable', 'subscribe', 'interop', 'initialValue'],
    summary: 'Macht aus einem Observable ein Signal, das immer den zuletzt emittierten Wert enthält.',
    purpose: [
      '`toSignal()` abonniert ein Observable sofort und legt jeden emittierten Wert im Signal ab. Das Abo wird automatisch beendet, wenn der Injection Context zerstört wird.',
      'Ohne `initialValue` ist der Wert bis zur ersten Emission `undefined`.',
    ],
    signatures: [
      { code: 'declare function toSignal<T>(source: Observable<T> | Subscribable<T>): Signal<T | undefined>;' },
      { label: 'mit initialValue', code: `declare function toSignal<T, const U extends T>(source: Observable<T> | Subscribable<T>, options: NoInfer<ToSignalOptions<T | U>> & {
    initialValue: U;
    requireSync?: false;
}): Signal<T | U>;` },
      { label: 'mit requireSync', code: `declare function toSignal<T>(source: Observable<T> | Subscribable<T>, options: NoInfer<ToSignalOptions<T>> & {
    initialValue?: undefined;
    requireSync: true;
}): Signal<T>;` },
    ],
    params: [
      { name: 'source', type: 'Observable<T> | Subscribable<T>', description: 'Die Quelle.' },
      { name: 'options.initialValue', type: 'unknown', description: 'Wert bis zur ersten Emission.', optional: true },
      { name: 'options.requireSync', type: 'boolean', description: 'Erzwingt eine synchrone erste Emission (sonst Laufzeitfehler).', optional: true },
      { name: 'options.manualCleanup', type: 'boolean', description: 'Abo nicht an DestroyRef koppeln.', optional: true },
      { name: 'options.injector', type: 'Injector', description: 'Für Aufrufe außerhalb des Injection Context.', optional: true },
    ],
    returns: { type: 'Signal<T | U>', description: 'Nur lesbares Signal mit dem letzten Wert.' },
    inputs: [{ name: 'interval(ms)', type: 'Observable<number>', description: 'Tick-Stream aus RxJS.' }],
    outputs: [{ name: 'tick()', type: 'number', description: 'Zuletzt emittierter Wert.' }],
    whenUseful: [
      'Bestehende Observable-APIs (Router, HttpClient, Formulare) in signalbasierte Templates einbinden.',
      'Ersatz für die `async`-Pipe.',
    ],
    onChange: 'Jede Emission setzt den Signal-Wert. Fehler im Observable werden beim nächsten Lesen des Signals geworfen.',
    pitfalls: [
      'Bei jedem Aufruf entsteht ein neues Abo – nicht in Gettern oder Templates aufrufen.',
      'Ohne `initialValue` muss das Template mit `undefined` umgehen.',
    ],
    comparison: [{ kind: 'angular', title: 'async-Pipe', text: '`{{ obs$ | async }}` abonniert im Template; `toSignal` macht den Wert auch im TypeScript-Code synchron lesbar.' }],
    related: ['toObservable', 'asyncSignal', 'resource'],
    links: [NG_DOCS.rxjs],
    compatibility: angularCompat('`ToSignalOptions` trägt in den Typings den Tag `@publicApi 20.0`.', '@angular/core/rxjs-interop'),
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { toSignal, toObservable } from '@angular/core/rxjs-interop';
import { interval, switchMap, EMPTY } from 'rxjs';

@Component({ selector: 'app-ticker', templateUrl: './ticker.html' })
export class Ticker {
  readonly running = signal(true);
  readonly tick = toSignal(
    toObservable(this.running).pipe(switchMap(on => (on ? interval(800) : EMPTY))),
    { initialValue: -1 },
  );
}`,
      html: `<button (click)="running.set(!running())">{{ running() ? 'Pause' : 'Start' }}</button>
<p>Letzter Wert: {{ tick() }}</p>`,
    },
    demo: { flow: true },
  },
  {
    id: 'toObservable',
    name: 'toObservable',
    source: 'angular',
    importPath: '@angular/core/rxjs-interop',
    category: 'interop',
    useCases: ['async-data', 'rate-limiting'],
    concepts: ['rxjs', 'injection-context'],
    tags: ['observable', 'pipe', 'operatoren', 'interop'],
    summary: 'Stellt ein Signal als Observable bereit, um RxJS-Operatoren darauf anzuwenden.',
    purpose: [
      '`toObservable()` emittiert den aktuellen Wert beim Abonnieren und danach jede Änderung – übertragen per `effect`.',
      'Damit lassen sich Operatoren wie `debounceTime`, `switchMap` oder `distinctUntilChanged` auf Signal-Zustand anwenden.',
    ],
    signatures: [{ code: 'declare function toObservable<T>(source: Signal<T>, options?: ToObservableOptions): Observable<T>;' }],
    params: [
      { name: 'source', type: 'Signal<T>', description: 'Das Signal, dessen Werte emittiert werden.' },
      { name: 'options.injector', type: 'Injector', description: 'Falls außerhalb des Injection Context.', optional: true },
    ],
    returns: { type: 'Observable<T>', description: 'Observable mit dem aktuellen und allen folgenden Werten.' },
    inputs: [{ name: 'text', type: 'WritableSignal<string>', description: 'Eingabe als Signal.' }],
    outputs: [{ name: 'Emissionen', type: 'string[]', description: 'Werte, die beim Abonnenten ankommen.' }],
    whenUseful: ['Signal-Zustand in bestehende RxJS-Pipelines einspeisen (z. B. Suchanfrage → HTTP mit `switchMap`).'],
    onChange: 'Laut Typings-Dokumentation läuft die Übertragung über einen `effect` und damit asynchron: Mehrere `set`-Aufrufe vor dem Effekt-Lauf führen zu *einer* Emission mit dem letzten Wert.',
    pitfalls: [
      'Nicht jede Zwischenänderung kommt an – dafür ist ein Subject geeigneter.',
      'Braucht einen Injection Context oder `injector`.',
    ],
    related: ['toSignal', 'debounceSignal', 'signalToIterator'],
    links: [NG_DOCS.rxjs],
    compatibility: angularCompat('`toObservable` trägt in den Typings den Tag `@publicApi 20.0`.', '@angular/core/rxjs-interop'),
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';

@Component({ selector: 'app-emissions', templateUrl: './emissions.html' })
export class Emissions {
  readonly text = signal('a');
  readonly received = signal<string[]>([]);

  constructor() {
    toObservable(this.text).subscribe(v => this.received.update(r => [...r, v]));
  }

  burst() {
    // drei synchrone Änderungen → nur der letzte Wert wird emittiert
    this.text.set('x'); this.text.set('y'); this.text.set('z');
  }
}`,
      html: `<input [value]="text()" (input)="text.set($any($event.target).value)">
<button (click)="burst()">3× synchron setzen</button>
@for (v of received(); track $index) { <code>{{ v }}</code> }`,
    },
    demo: {},
  },
  {
    id: 'resource',
    name: 'resource',
    source: 'angular',
    importPath: '@angular/core',
    category: 'interop',
    useCases: ['async-data'],
    concepts: ['async', 'injection-context'],
    tags: ['laden', 'status', 'loader', 'abort', 'reload'],
    summary: 'Lädt asynchrone Daten abhängig von Signal-Parametern und stellt Wert, Status und Fehler als Signals bereit.',
    purpose: [
      '`resource()` verbindet reaktive Parameter (`params`) mit einer asynchronen `loader`-Funktion. Ändern sich die Parameter, wird neu geladen und der vorige Ladevorgang per `AbortSignal` abgebrochen.',
      'Ergebnis ist ein `ResourceRef` mit Signals wie `value`, `status`, `error` und `isLoading`.',
    ],
    signatures: [
      { code: 'declare function resource<T, R>(options: ResourceOptions<T, R>): ResourceRef<T | undefined>;' },
      { label: 'mit defaultValue', code: `declare function resource<T, R>(options: ResourceOptions<T, R> & {
    defaultValue: NoInfer<T>;
}): ResourceRef<T>;` },
    ],
    params: [
      { name: 'options.params', type: '(ctx) => R', description: 'Reaktive Parameter. Ohne `params` wird nur bei `reload()` neu geladen.', optional: true },
      { name: 'options.loader', type: 'ResourceLoader<T, R>', description: 'Erhält `{ params, abortSignal, previous }` und liefert ein Promise.' },
      { name: 'options.defaultValue', type: 'T', description: 'Wert, solange kein geladener Wert vorliegt.', optional: true },
    ],
    returns: { type: 'ResourceRef<T>', description: 'Signals `value`, `status`, `error`, `isLoading` sowie `reload()`, `set()`, `destroy()`.' },
    inputs: [{ name: 'userId', type: 'WritableSignal<number>', description: 'Parameter, der das Laden auslöst.' }],
    outputs: [
      { name: 'status()', type: "ResourceStatus", description: "'idle' | 'error' | 'loading' | 'reloading' | 'resolved' | 'local'" },
      { name: 'value()', type: 'T', description: 'Geladener Wert.' },
    ],
    whenUseful: ['Detaildaten zu einer ausgewählten ID laden.', 'Lade- und Fehlerzustände ohne eigenes Boilerplate anzeigen.'],
    onChange: 'Eine Parameteränderung bricht den laufenden Loader ab (`abortSignal`), setzt den Status auf `loading` und ruft den Loader mit den neuen Parametern auf.',
    pitfalls: [
      'Laut Typings ist `resource` für *lesende* Operationen gedacht: Abbrüche könnten Mutationen mittendrin stoppen.',
      '`value()` wirft im Fehlerzustand – vorher `hasValue()` oder `status()` prüfen.',
    ],
    comparison: [{ kind: 'rxjs', title: 'switchMap', text: 'Ähnlich zu `params$.pipe(switchMap(p => load(p)))` – inklusive Abbruch, aber mit Status-Signals statt eigener Lade-Flags.' }],
    related: ['resourceRefToPromise', 'asyncSignal', 'toSignal'],
    links: [NG_DOCS.resource],
    compatibility: angularCompat('`resource` trägt in den Typings den Tag `@publicApi 22.0`.'),
    code: {
      ts: `import { Component, resource, signal } from '@angular/core';

@Component({ selector: 'app-user', templateUrl: './user.html' })
export class UserCard {
  readonly userId = signal(1);

  readonly user = resource({
    params: () => ({ id: this.userId() }),
    loader: ({ params, abortSignal }) => fakeFetchUser(params.id, abortSignal),
  });
}`,
      html: `<button (click)="userId.update(id => id + 1)">Nächster Nutzer</button>
<p>Status: {{ user.status() }}</p>
@if (user.hasValue()) { <p>{{ user.value().name }}</p> }`,
    },
    demo: {},
  },
];
