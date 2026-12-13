import { SignalEntry } from '../core/models';
import { gen } from './gen-helper';

export const STATE_ENTRIES: SignalEntry[] = [
  gen({
    id: 'historySignal',
    name: 'historySignal',
    category: 'state',
    useCases: ['undo-redo', 'user-input'],
    concepts: ['writable'],
    tags: ['undo', 'redo', 'verlauf', 'history'],
    summary: 'Ein Signal mit eingebautem Verlauf: `undo()`, `redo()` und Signals für `canUndo`/`canRedo`.',
    purpose: [
      'Die schreibbare Variante merkt sich jeden gesetzten Wert (Standard: bis zu 100). `undo()` stellt den vorigen Wert wieder her, `redo()` den rückgängig gemachten.',
      'Laut Doku verwirft ein neues `set` nach einem `undo` den Redo-Verlauf. Als gleich geltende Werte (`equal`) werden nicht aufgezeichnet.',
    ],
    signatures: [
      { label: 'schreibbar', code: 'declare function historySignal<T>(initialValue: T, options?: HistorySignalOptions<T>): WritableHistorySignal<T>;' },
      { label: 'aus einer Quelle', code: 'declare function historySignal<T>(source: ReactiveSource<T>, options?: HistorySignalOptions<T>): HistorySignal<T>;' },
    ],
    params: [
      { name: 'initialValue / source', type: 'T | ReactiveSource<T>', description: 'Startwert oder beobachtete Quelle.' },
      { name: 'options.limit', type: 'number', description: 'Maximale Anzahl gespeicherter Vorwerte. Standard: 100.', optional: true },
      { name: 'options.equal', type: 'ValueEqualityFn<T>', description: 'Gleiche Werte werden nicht aufgezeichnet.', optional: true },
    ],
    returns: { type: 'WritableHistorySignal<T>', description: '`undo()`, `redo()`, `clearHistory()`, `canUndo`, `canRedo` sowie `set`/`update`.' },
    inputs: [{ name: 'text.set()', type: 'string', description: 'Neuer Wert.' }, { name: 'undo() / redo()', type: 'Methode', description: 'Navigation im Verlauf.' }],
    outputs: [{ name: 'text()', type: 'string', description: 'Aktueller Wert.' }, { name: 'canUndo() / canRedo()', type: 'boolean', description: 'Ob Navigation möglich ist.' }],
    whenUseful: ['Editoren, Zeichenflächen, Formulare mit Rückgängig-Funktion.'],
    onChange: '`set` legt den alten Wert auf den Undo-Stapel und leert den Redo-Stapel. `undo()`/`redo()` verschieben Werte zwischen den Stapeln und liefern `true`, wenn etwas wiederhergestellt wurde.',
    pitfalls: [
      'In der Quell-Variante beobachtet ein Effekt die Quelle: Mehrere synchrone Änderungen können laut Doku zusammengefasst werden.',
      'Jeder Tastendruck ist ein Eintrag – ggf. mit `debounceSignal` kombinieren.',
    ],
    related: ['signal', 'reduceSignal', 'debounceSignal'],
    code: {
      ts: `import { Component } from '@angular/core';
import { historySignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-editor', templateUrl: './editor.html' })
export class Editor {
  readonly color = historySignal('#0018a8', { limit: 20 });
}`,
      html: `<input type="color" [value]="color()" (change)="color.set($any($event.target).value)">
<button (click)="color.undo()" [disabled]="!color.canUndo()">Undo</button>
<button (click)="color.redo()" [disabled]="!color.canRedo()">Redo</button>`,
    },
    demo: {},
  }),
  gen({
    id: 'sequenceSignal',
    name: 'sequenceSignal',
    category: 'state',
    useCases: ['scheduling', 'user-input'],
    concepts: ['readonly'],
    tags: ['sequenz', 'zyklus', 'next', 'cursor', 'iterieren'],
    summary: 'Durchläuft eine Folge von Werten mit `next()` und beginnt am Ende wieder von vorn.',
    purpose: [
      '`sequenceSignal` akzeptiert Arrays, Strings, Iterables oder einen eigenen „Cursor“. `next(n)` springt `n` Schritte weiter (auch rückwärts), `reset()` an den Anfang.',
      '`set(value)` springt zum nächsten passenden Element und wirft laut Doku, wenn es nicht vorkommt.',
    ],
    signatures: [{ code: 'declare function sequenceSignal<T>(sequence: ValueSource<SequenceSource<T>>, options?: SequenceSignalOptions): SequenceSignal<T>;' }],
    params: [
      { name: 'sequence', type: 'ValueSource<SequenceSource<T>>', description: 'ArrayLike, Iterable oder Cursor – auch als Signal.' },
      { name: 'options.disableAutoReset', type: 'boolean', description: 'Am Ende nicht automatisch neu beginnen.', optional: true },
    ],
    returns: { type: 'SequenceSignal<T>', description: 'Signal mit `next()`, `reset()`, `set()`, `update()`.' },
    inputs: [{ name: 'next(step)', type: 'number', description: 'Schritte vor/zurück.' }],
    outputs: [{ name: 'light()', type: 'string', description: 'Aktuelles Element.' }],
    whenUseful: ['Ampel-/Zustandszyklen, Karussells, Tab-Rotation.', 'Kombiniert mit `timerSignal` für automatische Abläufe.'],
    onChange: '`next()` bewegt den Cursor und setzt das neue Element als Wert. Am Ende geht es ohne `disableAutoReset` wieder am Anfang weiter.',
    pitfalls: ['`set` mit einem Wert, der nicht in der Sequenz ist, wirft einen Fehler.'],
    related: ['timerSignal', 'historySignal'],
    code: {
      ts: `import { Component } from '@angular/core';
import { sequenceSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-traffic-light', templateUrl: './traffic-light.html' })
export class TrafficLight {
  readonly light = sequenceSignal(['rot', 'rot-gelb', 'grün', 'gelb']);
}`,
      html: `<p>Ampel: {{ light() }}</p>
<button (click)="light.next(-1)">Zurück</button>
<button (click)="light.next()">Weiter</button>
<button (click)="light.reset()">Reset</button>`,
    },
    demo: {},
  }),
  gen({
    id: 'liftSignal',
    name: 'liftSignal',
    category: 'state',
    useCases: ['user-input'],
    concepts: ['writable'],
    tags: ['array', 'methoden', 'push', 'mutieren', 'immutabel'],
    summary: 'Hebt Methoden des Werts (z. B. `push`, `filter`) direkt aufs Signal – jede Änderung erzeugt einen neuen Wert.',
    purpose: [
      '`liftSignal(value, updaters, mutators)` erzeugt ein schreibbares Signal mit zusätzlichen Methoden. *Updater* sind Methoden, die einen neuen Wert zurückgeben (z. B. `filter`), *Mutatoren* verändern den Wert (z. B. `push`).',
      'Laut Doku wird bei Mutatoren zuvor geklont (`structuredClone` bzw. `Object.assign`), damit Angular eine neue Referenz sieht.',
    ],
    signatures: [{ code: 'declare function liftSignal<T extends NonNullable<unknown>, const U extends readonly UpdaterKey<T>[] | null | undefined, const M extends readonly MethodKey<T>[] | null | undefined = null>(valueSource: Exclude<T, Signal<unknown>> | WritableSignal<T>, updaters: U, mutators?: M, options?: LiftSignalOptions<T>): WritableSignal<T> & BoundMethods<T, NonNullable<M>> & BoundMethods<T, NonNullable<U>>;' }],
    params: [
      { name: 'valueSource', type: 'T | WritableSignal<T>', description: 'Startwert oder vorhandenes WritableSignal.' },
      { name: 'updaters', type: 'readonly UpdaterKey<T>[] | null', description: 'Methodennamen, die einen neuen Wert liefern.' },
      { name: 'mutators', type: 'readonly MethodKey<T>[] | null', description: 'Methodennamen, die den Wert verändern.', optional: true },
      { name: 'options.cloneFn', type: '(source: T) => T', description: 'Eigene Klon-Funktion.', optional: true },
    ],
    returns: { type: 'WritableSignal<T> & BoundMethods', description: 'WritableSignal plus die gehobenen Methoden.' },
    inputs: [{ name: 'push / pop / filter', type: 'Methode', description: 'Gehobene Array-Methoden.' }],
    outputs: [{ name: 'list()', type: 'number[]', description: 'Aktuelles Array (immer neue Referenz).' }],
    whenUseful: ['Listen und Objekte ergonomisch ändern, ohne jedes Mal `update(a => [...a, x])` zu schreiben.'],
    onChange: 'Ein Mutator klont den aktuellen Wert, ruft die Methode darauf auf und setzt den Klon. Ein Updater ruft die Methode auf und setzt das Ergebnis.',
    pitfalls: ['Klonen kostet Zeit bei großen Strukturen.', 'Rückgabewerte der Methoden (z. B. von `pop`) bekommst du nicht zurück – die gehobenen Methoden liefern `void`.'],
    related: ['signal', 'reduceSignal'],
    code: {
      ts: `import { Component } from '@angular/core';
import { liftSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-list', templateUrl: './list.html' })
export class NumberList {
  readonly list = liftSignal([1, 2, 3, 4], ['filter'], ['push', 'pop']);
}`,
      html: `<button (click)="list.push(list().length + 1)">push</button>
<button (click)="list.pop()">pop</button>
<button (click)="list.filter(n => n % 2 === 0)">filter gerade</button>
<p>{{ list().join(', ') }}</p>`,
    },
    demo: {},
  }),
  gen({
    id: 'tweenSignal',
    name: 'tweenSignal',
    category: 'animation',
    useCases: ['animation'],
    concepts: ['time', 'writable'],
    tags: ['tween', 'easing', 'animation', 'dauer', 'interpolation'],
    summary: 'Bewegt einen numerischen Wert über eine feste Dauer mit Easing zum neuen Ziel.',
    purpose: [
      '`tweenSignal` interpoliert bei jeder Änderung vom aktuellen zum neuen Wert – frameweise über `requestAnimationFrame`. Zahlen, Zahlen-Arrays und Records aus Zahlen funktionieren ohne eigenen Interpolator.',
      'Optionen: `duration`, `easing` und `delay`. Easing-Funktionen liegen unter `@ddtmm/angular-signal-generators/easings`.',
    ],
    signatures: [
      { label: 'numerisch', code: 'declare function tweenSignal<V extends ValueSource<number>>(source: V, options?: TweenNumericSignalOptions<number>): V extends ReactiveSource<number> ? TweenSignal<number> : WritableTweenSignal<number>;' },
      { label: 'beliebiger Typ mit Interpolator', code: 'declare function tweenSignal<T>(source: ValueSource<T>, options: TweenSignalOptions<T>): typeof source extends ReactiveSource<T> ? TweenSignal<T> : WritableTweenSignal<T>;' },
    ],
    params: [
      { name: 'source', type: 'ValueSource<T>', description: 'Startwert (schreibbar) oder Quelle (nur lesbar).' },
      { name: 'options.duration', type: 'number', description: 'Dauer in ms. Standard im Quellcode: 400.', optional: true },
      { name: 'options.easing', type: 'EasingFn', description: 'Verzerrt den Fortschritt (0…1).', optional: true },
      { name: 'options.delay', type: 'number', description: 'Verzögerung vor dem Start.', optional: true },
    ],
    returns: { type: 'TweenSignal<T> | WritableTweenSignal<T>', description: 'Mit `setOptions`; schreibbar zusätzlich `set(value, oneTimeOptions?)`.' },
    inputs: [{ name: 'target', type: 'WritableSignal<number>', description: 'Zielwert.' }],
    outputs: [{ name: 'tweened()', type: 'number', description: 'Animierter Zwischenwert.' }],
    whenUseful: ['Zahlen hochzählen, Fortschrittsbalken, Chart-Übergänge, Positionen.'],
    onChange: 'Ein neuer Zielwert startet eine Interpolation vom aktuell angezeigten Wert. Jeder Frame setzt den Zwischenwert; nach `duration` ist das Ziel erreicht.',
    pitfalls: ['Für nicht-numerische Werte ist ein `interpolator` Pflicht.', 'Bei „Bewegung reduzieren“ sollte die Dauer auf 0 gesetzt werden – die Demo macht das.'],
    related: ['springSignal', 'timerSignal'],
    importPath: '@ddtmm/angular-signal-generators',
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { tweenSignal } from '@ddtmm/angular-signal-generators';
import { easeOutBounce } from '@ddtmm/angular-signal-generators/easings';

@Component({ selector: 'app-progress', templateUrl: './progress.html' })
export class Progress {
  readonly target = signal(20);
  readonly tweened = tweenSignal(this.target, { duration: 800, easing: easeOutBounce });
}`,
      html: `<input type="range" min="0" max="100" [value]="target()" (input)="target.set(+$any($event.target).value)">
<div class="bar" [style.width.%]="tweened()"></div>`,
    },
    demo: { flow: true },
  }),
  gen({
    id: 'springSignal',
    name: 'springSignal',
    category: 'animation',
    useCases: ['animation'],
    concepts: ['time', 'writable'],
    tags: ['feder', 'physik', 'stiffness', 'damping'],
    summary: 'Bewegt einen numerischen Wert federnd zum Ziel – gesteuert über Steifigkeit und Dämpfung.',
    purpose: [
      'Statt fester Dauer simuliert `springSignal` eine Feder: `stiffness` bestimmt, wie schnell sie zieht, `damping`, wie stark Schwingungen gebremst werden.',
      '`clamp` hält den Wert zwischen Start und Ziel, `precision` bestimmt, wann die Animation als beendet gilt.',
    ],
    signatures: [
      { label: 'numerisch', code: 'declare function springSignal<V extends ValueSource<number>>(source: V, options?: SpringNumericSignalOptions<number>): V extends ReactiveSource<number> ? SpringSignal<number> : WritableSpringSignal<number>;' },
      { label: 'beliebiger Typ mit Interpolator', code: 'declare function springSignal<T>(source: ValueSource<T>, options: SpringSignalOptions<T>): typeof source extends ReactiveSource<T> ? SpringSignal<T> : WritableSpringSignal<T>;' },
    ],
    params: [
      { name: 'source', type: 'ValueSource<T>', description: 'Startwert oder Quelle.' },
      { name: 'options.stiffness', type: 'number', description: 'Je höher, desto schneller und stärker der Rückprall. Standard im Quellcode: 100.', optional: true },
      { name: 'options.damping', type: 'number', description: 'Je höher, desto weniger Bewegung. Standard im Quellcode: 3.', optional: true },
      { name: 'options.clamp', type: 'boolean', description: 'Innerhalb Start/Ziel bleiben.', optional: true },
      { name: 'options.precision', type: 'number', description: 'Schwelle für „fertig“.', optional: true },
    ],
    returns: { type: 'SpringSignal<T> | WritableSpringSignal<T>', description: 'Mit `setOptions`; schreibbar mit `set(value, oneTimeOptions?)`.' },
    inputs: [{ name: 'x.set(value)', type: 'number', description: 'Zielposition.' }],
    outputs: [{ name: 'x()', type: 'number', description: 'Aktuelle Position.' }],
    whenUseful: ['Natürlich wirkende UI-Bewegungen: Drag-Release, Cursor-Follower, Toggles.'],
    onChange: 'Ein neues Ziel ändert die Federkraft; jeder Frame berechnet aus Geschwindigkeit und Kraft eine neue Position, bis Geschwindigkeit und Abstand unter `precision` liegen.',
    pitfalls: ['Hohe Steifigkeit bei niedriger Dämpfung schwingt lange nach.'],
    related: ['tweenSignal'],
    code: {
      ts: `import { Component } from '@angular/core';
import { springSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-follower', templateUrl: './follower.html' })
export class Follower {
  readonly x = springSignal(0, { stiffness: 100, damping: 3 });
}`,
      html: `<div class="track" (click)="x.set($event.offsetX)">
  <span class="dot" [style.translate.px]="x()"></span>
</div>`,
    },
    demo: {},
  }),
];
