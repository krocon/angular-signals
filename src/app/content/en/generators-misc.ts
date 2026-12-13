import { EnMap } from './types';

export const EN_MISC: EnMap = {
  localStorageSignal: {
    summary: 'A writable signal whose value is stored in `localStorage` and restored on the next load.',
    purpose: [
      'On creation, it looks up `key`: if a stored value exists, it is used instead of `initialValue`. Every change is saved as JSON.',
      'Use `replacer`/`reviver` to customize serialization (e.g. for `Date`).',
    ],
    params: {
      'initialValue': 'Value used if nothing is stored.',
      'key': 'Key in localStorage – choose a unique one.',
      'options.replacer / reviver': 'For JSON.stringify / JSON.parse.',
    },
    returns: 'A regular WritableSignal.',
    inputs: { 'note.set()': 'New text.' },
    outputs: { 'note()': 'The value, even after a reload.' },
    whenUseful: ['Settings, drafts, last-selected filters. This site stores favorites and history exactly this way.'],
    onChange: 'A `set` updates the signal value and writes it to localStorage.',
    pitfalls: [
      'Only JSON-serializable values unless you provide your own `replacer`/`reviver`.',
      'According to the docs, a shared Map is used when Web Storage is not supported.',
    ],
    tags: ['localstorage', 'persistence', 'save', 'json'],
    code: {
      ts: `import { Component } from '@angular/core';
import { localStorageSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-note', templateUrl: './note.html' })
export class Note {
  readonly note = localStorageSignal('Hello Signals!', 'demo-note');
}`,
      html: `<textarea [value]="note()" (input)="note.set($any($event.target).value)"></textarea>
<p>Reload the page – the text stays.</p>`,
    },
  },
  sessionStorageSignal: {
    summary: 'Like `localStorageSignal`, but backed by `sessionStorage`: the value lives as long as the tab.',
    purpose: ['Same API as `localStorageSignal`. The value survives a reload, but not closing the tab.'],
    params: {
      'initialValue': 'Value used if nothing is stored.',
      'key': 'Key in sessionStorage.',
    },
    returns: 'A regular WritableSignal.',
    inputs: { 'visits.update()': 'Increment the counter.' },
    outputs: { 'visits()': 'Counter value for this session.' },
    whenUseful: ['Wizard progress, temporary filters, per-tab scroll positions.'],
    onChange: 'Every `set` writes the new value to sessionStorage.',
    pitfalls: ['A new tab starts empty – even for the same page.'],
    tags: ['sessionstorage', 'tab', 'persistence'],
    code: {
      html: `<button (click)="visits.update(v => v + 1)">Counter: {{ visits() }}</button>`,
    },
  },
  storageSignal: {
    summary: 'Syncs a signal with any store that provides `get(key)` and `set(key, value)`.',
    purpose: [
      'The foundation of the Web Storage variants. The `storageProvider` only needs to implement `get` and `set` – a `Map` is enough.',
      'According to the docs, `localStorageSignal` and `sessionStorageSignal` are usually the better choice.',
    ],
    params: {
      'initialValue': 'Value used if the store returns nothing.',
      'key': 'Key in the store.',
      'storageProvider': 'Object with `get(key)` and `set(key, value)`.',
    },
    returns: 'A regular WritableSignal.',
    inputs: { 'first.set()': 'Set a value through the first signal.' },
    outputs: { 'Store-Inhalt': 'What the provider currently holds.' },
    whenUseful: ['IndexedDB wrappers, cookies, tests with an in-memory store.'],
    onChange: 'A `set` writes to the provider. A signal created *later* with the same key starts with that value.',
    pitfalls: ['Two signals alive at the same time with the same key do not sync with each other – only the initial value is shared.'],
    tags: ['storage', 'provider', 'map', 'custom storage'],
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { storageSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-store', templateUrl: './store.html' })
export class Store {
  readonly provider = new Map<string, number>();
  readonly first = storageSignal(1, 'shared', this.provider);
  readonly second = signal<number | null>(null);

  createSecond() {
    // reads the initial value from the store
    this.second.set(storageSignal(1, 'shared', this.provider)());
  }
}`,
      html: `<button (click)="first.update(v => v + 1)">first: {{ first() }}</button>
<button (click)="createSecond()">Create second signal</button>
<p>Initial value of the second signal: {{ second() }}</p>`,
    },
  },
  asyncSignal: {
    summary: 'A signal that holds the latest value of a swappable Promise or Observable source.',
    purpose: [
      'You don\'t set the value, you set the *source* (`set(promise)` or `set(observable$)`). The signal value is the latest value emitted by the current source.',
      'Alternatively, the source is determined by a signal or a function – the result is then read-only.',
    ],
    signatureLabels: [undefined, 'Source from signal/function'],
    params: {
      'valueSource': 'Promise or Subscribable, or a signal of one.',
      'options.defaultValue': 'Value before the first emission.',
      'options.requireSync': 'The first emission must happen synchronously.',
    },
    returns: '`TransformedSignal<AsyncSource<T>, T>`: accepts sources, provides values.',
    inputs: { 'quote.set(promise)': 'New async source.' },
    outputs: { 'quote()': 'Most recently resolved value.' },
    whenUseful: ['Swappable data sources, e.g. a different Observable depending on the selection.'],
    onChange: 'A new source replaces the old one; later values from the old source are ignored. As soon as the new source emits, the value is set.',
    pitfalls: ['Without `defaultValue`, the value is initially `undefined`.'],
    comparison: [{ title: 'switchAll', text: 'Comparable to a Subject of Observables plus `switchAll()`.' }],
    tags: ['promise', 'observable', 'async', 'switch'],
    code: {
      ts: `import { Component } from '@angular/core';
import { asyncSignal } from '@ddtmm/angular-signal-generators';

const delay = <T>(value: T, ms: number) => new Promise<T>(r => setTimeout(() => r(value), ms));

@Component({ selector: 'app-quote', templateUrl: './quote.html' })
export class Quote {
  readonly quote = asyncSignal(delay('First value', 300), { defaultValue: '…' });

  loadSlow() { this.quote.set(delay('Slow (2 s)', 2000)); }
  loadFast() { this.quote.set(delay('Fast (300 ms)', 300)); }
}`,
      html: `<button (click)="loadSlow()">Slow source</button>
<button (click)="loadFast()">Fast source</button>
<p>{{ quote() }}</p>`,
    },
  },
  resourceRefToPromise: {
    summary: 'Waits until a `resource` has finished loading and returns its value as a Promise.',
    purpose: [
      'Handy when imperative code (e.g. a click handler) needs to wait for the result of a `resource` or `httpResource`.',
      'According to the docs: resolves immediately if already loaded; rejects immediately if there is an existing error.',
    ],
    params: {
      'resource': 'The resource.',
      'injector': 'For the internal effect, when called outside an injection context.',
    },
    returns: 'Resolves with the value or rejects with the error.',
    inputs: { 'id': 'Parameter of the resource.' },
    outputs: { 'Promise-Ergebnis': 'Shown in the log.' },
    whenUseful: ['Imperative flows: “scroll after loading”, tests, guards.'],
    onChange: 'An internal effect watches the resource\'s status and error and resolves the Promise as soon as it is no longer loading.',
    pitfalls: ['Outside an injection context, you must pass an `injector`.'],
    tags: ['resource', 'promise', 'await', 'httpResource'],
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
    console.log('loaded:', value);
  }
}`,
      html: `<button (click)="next()">Load next item and wait</button>
<p>Status: {{ item.status() }}</p>`,
    },
  },
  signalToIterator: {
    summary: 'Makes a signal iterable with `for await … of`: each new value is one loop iteration.',
    purpose: ['`signalToIterator(source)` returns an `AsyncIterableIterator` that yields the current value and then every new value.'],
    params: {
      'source': 'The signal.',
      'options.injector': 'When used outside an injection context.',
    },
    returns: 'Async iterator, including `return()`.',
    inputs: { 'step': 'A value that changes.' },
    outputs: { 'Schleifendurchläufe': 'Log of the `for await` loop.' },
    whenUseful: ['Sequential async flows that wait for state changes (wizards, animation chains).'],
    onChange: 'Each new value (as observed by Angular) lets the waiting `for await` loop run one iteration.',
    pitfalls: [
      'As with effects, rapid consecutive synchronous changes may be coalesced.',
      'End the loop with `break` or `iterator.return()`.',
    ],
    tags: ['iterator', 'for await', 'async iterable'],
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
      this.log.update(l => [...l, \`Iteration with \${value}\`]);
    }
  }
}`,
      html: `<button (click)="step.update(s => s + 1)">Increment value ({{ step() }})</button>
@for (line of log(); track $index) { <div>{{ line }}</div> }`,
    },
  },
  gatedEffect: {
    summary: 'An `effect` with gate conditions: only from `start` on, only when `filter` passes, at most `times` times, until `until`.',
    purpose: [
      '`gatedEffect` extends `effect` with conditions. According to the docs, it ends after `times` runs or as soon as `until` returns true – and then cleans itself up.',
      '`start` is checked until it has been true once; `filter` prevents individual runs.',
    ],
    params: {
      'effectFn': 'The effect function.',
      'options.start': 'Nothing runs until this first returns true.',
      'options.filter': 'false prevents a run.',
      'options.times': 'Maximum number of runs.',
      'options.until': 'true ends the effect.',
    },
    returns: 'Same as for `effect`.',
    inputs: {
      'value': 'Signal the effect reacts to.',
      'enabled': 'Start condition.',
    },
    outputs: { 'Effekt-Läufe': 'Log.' },
    whenUseful: ['“Run once as soon as the data is there.”', 'Effects that should end after a condition is met.'],
    onChange: 'On every change, the effect first checks the gate conditions. Runs blocked by `filter`/`start` do not count toward `times`.',
    pitfalls: ['The conditions read signals too, so they become dependencies.'],
    tags: ['effect', 'filter', 'start', 'until', 'times'],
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
      this.log.update(l => [...l, \`Run with \${v}\`]);
    }, {
      start: () => this.enabled(),
      filter: () => this.value() % 2 === 0,
      times: 3,
    });
  }
}`,
      html: `<button (click)="enabled.set(true)">Enable start</button>
<button (click)="value.update(v => v + 1)">Value: {{ value() }}</button>`,
    },
  },
  inspect: {
    summary: 'Reports the fully resolved state of a signal, or of a structure containing signals, on every change.',
    purpose: [
      '`inspect(subject)` uses `nestSignal` internally and by default prints the result with `console.log`. Use `reporter` to redirect the output.',
      'According to the docs, `inspect` only runs in dev mode by default (`runInProdMode` changes that).',
    ],
    params: {
      'subject': 'Signal, object or array containing signals.',
      'options.reporter': 'Custom output instead of console.log.',
      'options.skipInitial': 'Do not report the first value.',
      'options.runInProdMode': 'Also run in prod mode.',
    },
    returns: 'No return value.',
    inputs: { 'x, y': 'Signals inside a structure.' },
    outputs: { 'Reporter-Ausgaben': 'Shown here in the panel instead of the console.' },
    whenUseful: ['Quick debugging of signal structures without writing your own effect.'],
    onChange: 'Every change to a contained signal calls the reporter with the resolved overall value.',
    pitfalls: ['In a production build (without `runInProdMode`), nothing happens – that is why the demo sets `runInProdMode: true`.'],
    tags: ['debug', 'logging', 'devmode', 'reporter'],
  },
};
