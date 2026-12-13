import { SignalEntry } from '../core/models';
import { gen } from './gen-helper';

export const TIMING_ENTRIES: SignalEntry[] = [
  gen({
    id: 'debounceSignal',
    name: 'debounceSignal',
    category: 'timing',
    useCases: ['rate-limiting', 'user-input'],
    concepts: ['time', 'writable', 'injection-context'],
    tags: ['debounce', 'suche', 'eingabe', 'verzögern'],
    summary: 'Übernimmt einen neuen Wert erst, wenn seit der letzten Änderung eine bestimmte Zeit vergangen ist.',
    purpose: [
      '`debounceSignal` gibt es in zwei Formen: Aus einer reaktiven Quelle entsteht ein nur lesbares, verzögertes Signal. Aus einem Startwert entsteht ein schreibbares Signal, dessen `set`/`update` verzögert sichtbar werden.',
      'Jede neue Änderung startet die Wartezeit von vorn. Erst wenn es ruhig bleibt, erscheint der letzte Wert.',
    ],
    signatures: [
      { label: 'aus einer Quelle (nur lesbar)', code: "declare function debounceSignal<T>(source: ReactiveSource<T>, debounceTime: ValueSource<number>, options?: DebounceSignalOptions & Pick<CreateSignalOptions<T>, 'debugName'>): Signal<T>;" },
      { label: 'aus einem Startwert (schreibbar)', code: 'declare function debounceSignal<T>(initialValue: T, debounceTime: ValueSource<number>, options?: DebounceSignalOptions & CreateSignalOptions<T>): DebouncedSignal<T>;' },
    ],
    params: [
      { name: 'source / initialValue', type: 'ReactiveSource<T> | T', description: 'Signal, Funktion oder Observable – oder ein Startwert für die schreibbare Variante.' },
      { name: 'debounceTime', type: 'ValueSource<number>', description: 'Ruhezeit in Millisekunden. Darf selbst ein Signal sein.' },
      { name: 'options.injector', type: 'Injector', description: 'Wenn nicht im Injection Context erzeugt.', optional: true },
    ],
    returns: { type: 'Signal<T> | DebouncedSignal<T>', description: '`DebouncedSignal` = Signal plus `set`, `update`, `asReadonly`.' },
    inputs: [
      { name: 'query', type: 'WritableSignal<string>', description: 'Sofortiger Eingabewert.' },
      { name: 'delay', type: 'WritableSignal<number>', description: 'Ruhezeit in ms (als Signal).' },
    ],
    outputs: [{ name: 'debounced()', type: 'string', description: 'Wert nach der Ruhezeit.' }],
    whenUseful: ['Suchfelder: erst nach einer Tipp-Pause suchen.', 'Speichern von Entwürfen, Validierung, Resize-Berechnungen.'],
    onChange: 'Jede Änderung der Quelle (re)startet einen Timer. Läuft er ab, ohne dass eine weitere Änderung kam, wird der aktuelle Quellwert in das Ausgabesignal geschrieben. Zwischenwerte erscheinen nie in der Ausgabe.',
    pitfalls: [
      'Die Quell-Variante beobachtet die Quelle über einen `effect` – sie braucht einen Injection Context oder `injector`.',
      'Bei Dauerfeuer (z. B. Tippen ohne Pause) erscheint so lange gar kein neuer Wert. Für regelmäßige Zwischenstände eignet sich `throttleSignal`.',
    ],
    comparison: [
      { kind: 'rxjs', title: 'debounceTime', text: 'Entspricht `source$.pipe(debounceTime(ms))`, liefert aber jederzeit einen synchron lesbaren Wert.', code: 'const debounced$ = query$.pipe(debounceTime(500));' },
    ],
    related: ['throttleSignal', 'timerSignal', 'toObservable'],
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { debounceSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-search', templateUrl: './search.html' })
export class Search {
  readonly query = signal('');
  readonly delay = signal(500);
  readonly debounced = debounceSignal(this.query, this.delay);
}`,
      html: `<input [value]="query()" (input)="query.set($any($event.target).value)">
<input type="range" min="100" max="2000" step="100"
       [value]="delay()" (input)="delay.set(+$any($event.target).value)">
<p>Sofort: {{ query() }}</p>
<p>Debounced: {{ debounced() }}</p>`,
    },
    demo: { flow: true, marble: true, urlParams: ['delay'] },
  }),
  gen({
    id: 'throttleSignal',
    name: 'throttleSignal',
    category: 'timing',
    useCases: ['rate-limiting', 'user-input'],
    concepts: ['time', 'writable', 'injection-context'],
    tags: ['throttle', 'drosseln', 'leading', 'trailing', 'scroll'],
    summary: 'Lässt höchstens einen neuen Wert pro Zeitfenster durch – wahlweise am Anfang und/oder am Ende.',
    purpose: [
      '`throttleSignal` begrenzt, wie oft sich ein Wert ändert. `throttleTime` ist die Mindestzeit zwischen ausgegebenen Werten.',
      'Mit `leading` (Standard `true`) wird die erste Änderung eines Zeitfensters sofort ausgegeben, mit `trailing` (Standard `true`) der zuletzt unterdrückte Wert am Ende des Fensters.',
    ],
    signatures: [
      { label: 'aus einer Quelle (nur lesbar)', code: "declare function throttleSignal<T>(source: ReactiveSource<T>, throttleTime: ValueSource<number>, options?: ThrottleSignalOptions & Pick<CreateSignalOptions<T>, 'debugName'>): Signal<T>;" },
      { label: 'aus einem Startwert (schreibbar)', code: 'declare function throttleSignal<T>(initialValue: T, throttleTime: ValueSource<number>, options?: ThrottleSignalOptions & CreateSignalOptions<T>): ThrottledSignal<T>;' },
    ],
    params: [
      { name: 'source / initialValue', type: 'ReactiveSource<T> | T', description: 'Quelle oder Startwert.' },
      { name: 'throttleTime', type: 'ValueSource<number>', description: 'Mindestabstand in ms zwischen Ausgaben, auch als Signal.' },
      { name: 'options.leading', type: 'boolean', description: 'Erste Änderung im Zeitfenster sofort ausgeben. Standard: true.', optional: true },
      { name: 'options.trailing', type: 'boolean', description: 'Letzten unterdrückten Wert am Fensterende ausgeben. Standard: true.', optional: true },
      { name: 'options.injector', type: 'Injector', description: 'Wenn nicht im Injection Context erzeugt.', optional: true },
    ],
    returns: { type: 'Signal<T> | ThrottledSignal<T>', description: '`ThrottledSignal` = Signal plus `set`, `update`, `asReadonly`.' },
    inputs: [
      { name: 'clicks', type: 'WritableSignal<number>', description: 'Zähler, der bei jedem Klick erhöht wird.' },
      { name: 'leading / trailing', type: 'boolean', description: 'Optionen der Drosselung.' },
    ],
    outputs: [{ name: 'throttled()', type: 'number', description: 'Gedrosselter Zählerstand.' }],
    whenUseful: ['Scroll- und Pointer-Positionen, Fortschrittsanzeigen.', 'Live-Vorschauen, die regelmäßig, aber nicht bei jedem Tastendruck aktualisieren sollen.'],
    onChange: 'Kommt eine Änderung außerhalb eines laufenden Fensters, wird sie (bei `leading`) sofort ausgegeben und ein Fenster beginnt. Änderungen im Fenster werden gesammelt; am Ende wird (bei `trailing`) der letzte davon ausgegeben.',
    pitfalls: [
      'Mit `leading: false` und `trailing: false` kommt nie ein Wert durch.',
      'Optionen werden beim Erzeugen gelesen; zum Umschalten muss das Signal neu erzeugt werden (die Demo macht genau das).',
    ],
    comparison: [{ kind: 'rxjs', title: 'throttleTime', text: 'Entspricht `throttleTime(ms, undefined, { leading, trailing })` aus RxJS.', code: 'clicks$.pipe(throttleTime(1000, asyncScheduler, { leading: true, trailing: true }));' }],
    related: ['debounceSignal', 'timerSignal', 'eventSignal'],
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { throttleSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-clicker', templateUrl: './clicker.html' })
export class Clicker {
  readonly clicks = signal(0);
  readonly windowMs = signal(1000);
  readonly throttled = throttleSignal(this.clicks, this.windowMs, {
    leading: true,
    trailing: true,
  });
}`,
      html: `<button (click)="clicks.update(c => c + 1)">Klick ({{ clicks() }})</button>
<p>Gedrosselt: {{ throttled() }}</p>`,
    },
    demo: { flow: true, marble: true, urlParams: ['window', 'leading', 'trailing'] },
  }),
  gen({
    id: 'timerSignal',
    name: 'timerSignal',
    category: 'timing',
    useCases: ['scheduling'],
    concepts: ['time', 'readonly', 'injection-context'],
    tags: ['interval', 'countdown', 'pause', 'resume', 'ticks'],
    summary: 'Ein Signal, das nach einer Zeit und optional in Intervallen hochzählt – mit Pause, Fortsetzen und Neustart.',
    purpose: [
      '`timerSignal(timerTime, intervalTime)` emittiert nach `timerTime` ms den ersten Tick und danach alle `intervalTime` ms. Ohne Intervall ist es ein einmaliger Timer.',
      'Der Wert ist die Anzahl der Ticks oder – mit `selector` – ein daraus berechneter Wert. `state` zeigt `running`, `paused`, `stopped` oder `destroyed`.',
    ],
    signatures: [
      { code: 'declare function timerSignal(timerTime: ValueSource<number>, intervalTime?: ValueSource<number> | null, options?: TimerSignalOptions): TimerSignal<number>;' },
      { label: 'mit selector', code: `declare function timerSignal<T>(timerTime: ValueSource<number>, intervalTime: ValueSource<number> | null | undefined, options: TimerSignalOptions<T> & {
    selector: (tickCount: number) => T;
}): TimerSignal<T>;` },
    ],
    params: [
      { name: 'timerTime', type: 'ValueSource<number>', description: 'Zeit bis zum ersten Tick in ms.' },
      { name: 'intervalTime', type: 'ValueSource<number> | null', description: 'Abstand weiterer Ticks; ohne Wert einmaliger Timer.', optional: true },
      { name: 'options.stopped', type: 'boolean', description: 'Timer startet nicht automatisch.', optional: true },
      { name: 'options.selector', type: '(tickCount) => T', description: 'Bildet die Tick-Anzahl auf den Ausgabewert ab.', optional: true },
      { name: 'options.missedTickBehavior', type: "'discard' | 'coalesce'", description: 'Umgang mit verpassten Ticks. Standard: discard.', optional: true },
    ],
    returns: { type: 'TimerSignal<T>', description: 'Signal plus `pause()`, `resume()`, `restart()` und `state`.' },
    inputs: [
      { name: 'interval', type: 'WritableSignal<number>', description: 'Intervall in ms.' },
      { name: 'pause/resume/restart', type: 'Methode', description: 'Steuerung des Timers.' },
    ],
    outputs: [
      { name: 'timer()', type: 'number', description: 'Anzahl Ticks.' },
      { name: 'timer.state()', type: 'TimerSignalStatus', description: 'Zustand des Timers.' },
    ],
    whenUseful: ['Countdowns, Polling-Takte, Slideshows, Zeitanzeigen.'],
    onChange: 'Bei jedem Tick wird der Zähler erhöht und (über `selector`) der neue Wert gesetzt. `pause()` merkt sich die Restzeit, `resume()` setzt mit ihr fort, `restart()` beginnt von vorn.',
    pitfalls: [
      'Außerhalb des Browsers startet der Timer laut Typings standardmäßig gestoppt.',
      'Im Hintergrund-Tab drosseln Browser Timer; `missedTickBehavior` legt fest, wie verpasste Ticks gezählt werden.',
    ],
    comparison: [{ kind: 'rxjs', title: 'timer(due, period)', text: 'Wie `timer(500, 1000)` aus RxJS – aber mit eingebauter Pause und lesbarem Status.' }],
    related: ['debounceSignal', 'throttleSignal', 'sequenceSignal'],
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { timerSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-ticker', templateUrl: './ticker.html' })
export class Ticker {
  readonly interval = signal(1000);
  readonly timer = timerSignal(this.interval, this.interval);
}`,
      html: `<p>Ticks: {{ timer() }} · Status: {{ timer.state() }}</p>
<button (click)="timer.pause()">Pause</button>
<button (click)="timer.resume()">Fortsetzen</button>
<button (click)="timer.restart()">Neustart</button>`,
    },
    demo: { flow: true, marble: true, urlParams: ['interval'] },
  }),
];
