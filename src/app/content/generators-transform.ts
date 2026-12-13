import { SignalEntry } from '../core/models';
import { gen } from './gen-helper';

export const TRANSFORM_ENTRIES: SignalEntry[] = [
  gen({
    id: 'mapSignal',
    name: 'mapSignal',
    category: 'transform',
    useCases: ['derived-state', 'user-input'],
    concepts: ['derived', 'transformed', 'writable'],
    tags: ['map', 'selector', 'kombinieren', 'umrechnen'],
    summary: 'Bildet einen oder mehrere Signal-Werte über einen Selector ab – oder wandelt jeden geschriebenen Wert sofort um.',
    purpose: [
      'Mit mehreren Quellen (`mapSignal(a, b, (a, b) => …)`) entsteht ein nur lesbares Signal. Laut Doku werden dabei *alle* Werte neu gelesen, auch wenn der Selector nur einige verwendet – ein Unterschied zu `computed`.',
      'Mit einem Startwert (`mapSignal(1, x => x + 1)`) entsteht ein schreibbares Signal: Du schreibst den Eingabewert, lesen liefert den abgebildeten Wert. Über `.input` ist der Rohwert erreichbar.',
    ],
    signatures: [
      { label: 'aus Quellen (nur lesbar)', code: 'declare function mapSignal<const T extends FromReactiveTupleType, R>(...params: FromReactiveParameters<T, R> | FromReactiveParametersWithOptions<T, R>): Signal<R>;' },
      { label: 'aus Startwert (schreibbar)', code: 'declare function mapSignal<T, R>(initialValue: T, selector: (x: T) => R, options?: MapSignalOptions<R>): MapSignal<T, R>;' },
    ],
    params: [
      { name: '...inputs', type: 'ReactiveSource[]', description: 'Eine oder mehrere Quellen.' },
      { name: 'selector', type: '(...values) => R', description: 'Bildet die Werte auf das Ergebnis ab.' },
      { name: 'initialValue', type: 'T', description: 'Schreibbare Variante: Eingabe-Startwert.' },
      { name: 'options.equal', type: 'ValueEqualityFn<R>', description: 'Gleichheit des Ergebnisses.', optional: true },
    ],
    returns: { type: 'Signal<R> | MapSignal<T, R>', description: '`MapSignal` hat `set`, `update`, `asReadonly` und `input`.' },
    inputs: [
      { name: 'celsius.set()', type: 'number', description: 'Eingabewert in °C (schreibbare Variante).' },
      { name: 'a, b', type: 'WritableSignal<number>', description: 'Zwei Quellen (Quell-Variante).' },
    ],
    outputs: [
      { name: 'celsius()', type: 'number', description: 'Abgebildeter Wert in °F.' },
      { name: 'sum()', type: 'number', description: 'a + b.' },
    ],
    whenUseful: ['Eingaben normalisieren (Trim, Einheiten, Parsing) direkt beim Schreiben.', 'Mehrere Signals mit einer klaren Funktion kombinieren.'],
    onChange: 'Schreibbare Variante: `set(x)` setzt den Eingabewert, der Selector berechnet den Ausgabewert. Quell-Variante: Ändert sich eine Quelle, wird der Selector mit allen aktuellen Werten aufgerufen.',
    pitfalls: ['`set` erwartet den *Eingabetyp*, gelesen wird der *Ausgabetyp*. Wer den Rohwert anzeigen will, nutzt `.input()`.'],
    comparison: [{ kind: 'angular', title: 'computed', text: '`computed(() => a() + b())` liest nur die Signals, die die Funktion tatsächlich aufruft. `mapSignal` liest immer alle übergebenen Quellen.' }],
    related: ['computed', 'reduceSignal', 'filterSignal', 'linkedSignal'],
    code: {
      ts: `import { Component } from '@angular/core';
import { mapSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-temperature', templateUrl: './temperature.html' })
export class Temperature {
  // set() nimmt °C entgegen, lesen liefert °F
  readonly fahrenheit = mapSignal<number, number>(20, (c: number) => Math.round((c * 9 / 5 + 32) * 10) / 10);
}`,
      html: `<input type="range" min="-20" max="40"
       [value]="fahrenheit.input()" (input)="fahrenheit.set(+$any($event.target).value)">
<p>{{ fahrenheit.input() }} °C = {{ fahrenheit() }} °F</p>`,
    },
    demo: { flow: true },
  }),
  gen({
    id: 'reduceSignal',
    name: 'reduceSignal',
    category: 'transform',
    useCases: ['derived-state', 'user-input'],
    concepts: ['writable', 'transformed'],
    tags: ['reduce', 'akkumulieren', 'summe', 'reducer'],
    summary: 'Jeder geschriebene Wert wird mit dem bisherigen Zustand über eine Reducer-Funktion verrechnet.',
    purpose: [
      '`reduceSignal(initial, (prior, current) => next)` funktioniert wie `Array.reduce` über die Zeit: `set(x)` ersetzt nicht, sondern ruft den Reducer mit dem bisherigen Wert und `x` auf.',
      'Der Eingabetyp (`U`) darf sich vom Zustandstyp (`T`) unterscheiden – z. B. Aktionen, die einen Zustand verändern.',
    ],
    signatures: [
      { code: 'declare function reduceSignal<T>(initialValue: T, callbackFn: (prior: T, current: T) => T, options?: CreateSignalOptions<T>): ReduceSignal<T, T>;' },
      { label: 'mit eigenem Eingabetyp', code: 'declare function reduceSignal<T, U>(initialValue: T, callbackFn: (prior: T, current: U) => T, options?: CreateSignalOptions<T>): ReduceSignal<T, U>;' },
    ],
    params: [
      { name: 'initialValue', type: 'T', description: 'Startzustand.' },
      { name: 'callbackFn', type: '(prior: T, current: U) => T', description: 'Reducer: verrechnet Zustand und neuen Eingabewert.' },
    ],
    returns: { type: 'ReduceSignal<T, U>', description: 'Signal mit `set(value: U)`, `update(fn)` und `asReadonly()`.' },
    inputs: [{ name: 'total.set(amount)', type: 'number', description: 'Betrag, der verrechnet wird.' }],
    outputs: [{ name: 'total()', type: 'number', description: 'Laufende Summe.' }],
    whenUseful: ['Laufende Summen, Zähler, Event-Protokolle.', 'Kleine Zustandsautomaten mit Aktionen.'],
    onChange: '`set(x)` ruft sofort `callbackFn(prior, x)` auf; das Ergebnis wird der neue Wert.',
    pitfalls: ['`set` bedeutet hier „Eingabe verrechnen“, nicht „Wert ersetzen“ – im Team klar benennen.'],
    comparison: [{ kind: 'rxjs', title: 'scan', text: 'Entspricht `amount$.pipe(scan((sum, x) => sum + x, 0))`.' }],
    related: ['mapSignal', 'filterSignal', 'historySignal'],
    code: {
      ts: `import { Component } from '@angular/core';
import { reduceSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-wallet', templateUrl: './wallet.html' })
export class Wallet {
  readonly total = reduceSignal(0, (sum: number, amount: number) => sum + amount);
}`,
      html: `<button (click)="total.set(5)">+5</button>
<button (click)="total.set(-3)">−3</button>
<p>Summe: {{ total() }}</p>`,
    },
    demo: { flow: true },
  }),
  gen({
    id: 'filterSignal',
    name: 'filterSignal',
    category: 'transform',
    useCases: ['user-input'],
    concepts: ['writable'],
    tags: ['filter', 'validierung', 'guard', 'typeguard'],
    summary: 'Ein schreibbares Signal, das nur Werte annimmt, die eine Filterfunktion bestehen.',
    purpose: [
      '`filterSignal(initial, fn)` übernimmt `set`/`update` nur, wenn `fn(wert)` `true` liefert. Andere Werte werden ignoriert, der alte Wert bleibt.',
      'Mit einer Type-Guard-Funktion kann der Ausgabetyp enger sein als der Eingabetyp.',
    ],
    signatures: [
      { label: 'mit Type Guard', code: 'declare function filterSignal<T, O extends T>(initialValue: O, filterFn: (x: T) => x is O, options?: CreateSignalOptions<O>): FilterSignal<T, O>;' },
      { code: 'declare function filterSignal<O>(initialValue: O, filterFn: (x: O) => boolean, options?: CreateSignalOptions<O>): FilterSignal<O>;' },
    ],
    params: [
      { name: 'initialValue', type: 'O', description: 'Startwert (sollte den Filter bestehen).' },
      { name: 'filterFn', type: '(x) => boolean', description: 'Entscheidet, ob ein Wert übernommen wird.' },
    ],
    returns: { type: 'FilterSignal<T, O>', description: 'Signal mit `set`, `update`, `asReadonly`.' },
    inputs: [{ name: 'even.set(n)', type: 'number', description: 'Beliebige Zahl.' }],
    outputs: [{ name: 'even()', type: 'number', description: 'Letzte gerade Zahl.' }],
    whenUseful: ['Nur gültige Eingaben übernehmen (Bereich, Format).', 'Ungültige Zwischenzustände eines Formularfelds ausblenden.'],
    onChange: 'Besteht der Wert den Filter, wird er gesetzt; sonst passiert nichts – auch keine Benachrichtigung.',
    pitfalls: ['Es gibt kein Feedback über verworfene Werte. Wer „ungültig“ anzeigen will, braucht zusätzlich den Rohwert.'],
    comparison: [{ kind: 'rxjs', title: 'filter', text: 'Wie `filter(fn)` in einer Pipe – aber der letzte gültige Wert bleibt synchron lesbar.' }],
    related: ['mapSignal', 'reduceSignal', 'linkedSignal'],
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { filterSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-even', templateUrl: './even.html' })
export class EvenOnly {
  readonly raw = signal(2);
  readonly even = filterSignal<number>(2, (n: number) => n % 2 === 0);

  write(n: number) {
    this.raw.set(n);
    this.even.set(n); // ungerade Zahlen werden verworfen
  }
}`,
      html: `<input type="number" [value]="raw()" (input)="write(+$any($event.target).value)">
<p>Gefiltert: {{ even() }}</p>`,
    },
    demo: { flow: true },
  }),
  gen({
    id: 'nestSignal',
    name: 'nestSignal',
    category: 'transform',
    useCases: ['derived-state', 'debugging'],
    concepts: ['derived', 'transformed'],
    tags: ['verschachtelt', 'auflösen', 'objekt', 'deep'],
    summary: 'Löst Signals, die in Objekten, Arrays, Maps oder Sets stecken, rekursiv zu ihren Werten auf.',
    purpose: [
      '`nestSignal` nimmt eine Struktur, die irgendwo Signals enthält, und liefert dieselbe Struktur mit den aktuellen Werten. Ändert sich ein inneres Signal, ändert sich der Gesamtwert.',
      'Laut Typings ersetzt der Werttyp `NestSignalValue<T>` Signals rekursiv durch ihre Werttypen.',
    ],
    signatures: [
      { label: 'aus einer Quelle', code: 'declare function nestSignal<T>(source: ReactiveSource<T>, options?: NestSignalOptions<T>): Signal<NestSignalValue<T>>;' },
      { label: 'aus einem Startwert', code: 'declare function nestSignal<T>(initialValue: T, options?: NestSignalOptions<T>): TransformedSignal<T, NestSignalValue<T>>;' },
    ],
    params: [
      { name: 'source / initialValue', type: 'T', description: 'Struktur mit Signals.' },
      { name: 'options.ignoreErrors', type: 'boolean', description: 'Fehler abfangen; der Wert wird dann `undefined`.', optional: true },
    ],
    returns: { type: 'Signal<NestSignalValue<T>>', description: 'Struktur mit aufgelösten Werten.' },
    inputs: [{ name: 'name, age', type: 'WritableSignal', description: 'Innere Signals eines Objekts.' }],
    outputs: [{ name: 'resolved()', type: '{ name: string; age: number }', description: 'Objekt mit Werten statt Signals.' }],
    whenUseful: ['Snapshots von Signal-Strukturen für Logging, Serialisierung oder Debug-Anzeigen.'],
    onChange: 'Jede Änderung eines inneren Signals führt zu einem neuen aufgelösten Gesamtwert.',
    pitfalls: ['Große Strukturen werden bei jeder Änderung neu aufgelöst – für sehr große Bäume nicht im Hot Path verwenden.'],
    related: ['inspect', 'computed'],
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { nestSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-profile', templateUrl: './profile.html' })
export class Profile {
  readonly name = signal('Ada');
  readonly age = signal(36);
  readonly resolved = nestSignal({ name: this.name, age: this.age, tags: ['admin'] });
}`,
      html: `<input [value]="name()" (input)="name.set($any($event.target).value)">
<button (click)="age.update(a => a + 1)">Geburtstag</button>
<pre>{{ resolved() | json }}</pre>`,
    },
    demo: {},
  }),
];
