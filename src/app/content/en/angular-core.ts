import { EnMap } from './types';

export const EN_ANGULAR_CORE: EnMap = {
  signal: {
    summary: 'A writable value that automatically notifies all readers as soon as it changes.',
    purpose: [
      '`signal()` is the foundation: it holds a value that you replace with `set()` or compute from the previous value with `update()`.',
      'Whoever reads the signal – a template, a `computed` or an `effect` – is registered as a dependency and re-evaluated on the next change.',
    ],
    params: {
      initialValue: 'Initial value of the signal.',
      'options.equal': 'Equality function that determines when a new value counts as “equal”.',
      'options.debugName': 'Name shown in Angular DevTools.',
    },
    returns: 'Callable to read; `set`, `update` and `asReadonly` to write or pass it on.',
    inputs: {
      'set(value) / update(fn)': 'New value, or a function from the old value to the new one.',
    },
    outputs: {
      'count()': 'Current value.',
    },
    whenUseful: [
      'Local UI state of a component: counters, open panels, form values.',
      'As a source for derived values (`computed`) and utilities such as `debounceSignal`.',
    ],
    onChange:
      'On `set`/`update` the value is replaced immediately. If it is equal to the old one according to `equal`, nothing happens. Otherwise dependent `computed`s are marked as stale, and effects and the template are scheduled for their next run.',
    pitfalls: [
      'Do not mutate objects and arrays in place: with the same reference, the default comparison (`Object.is`) detects no change. Always set a new reference.',
      'A signal without parentheses in the template (`{{ count }}`) displays the function, not the value.',
    ],
    comparison: [
      {
        title: 'BehaviorSubject',
        text: 'A `BehaviorSubject` also holds a current value, but needs a subscription and manual cleanup. A signal is read synchronously and requires no subscription.',
      },
    ],
    tags: ['state', 'set', 'update', 'basics'],
    compatStatement: '`signal` is declared without a preview or experimental tag in the version used.',
    code: {
      html: `<p>Value: {{ count() }}</p>
<button (click)="increment()">+1</button>
<button (click)="reset()">Reset</button>`,
    },
  },

  computed: {
    summary: 'Derives a read-only value from other signals and recomputes it only when needed.',
    purpose: [
      '`computed()` describes a value as a function of other signals. Angular remembers which signals were read during the computation.',
      'The result is cached and only recomputed when a dependency has changed and the value is read.',
    ],
    params: {
      computation: 'The computation; every signal read inside it becomes a dependency.',
      'options.equal': 'Comparison that determines when a recomputed value counts as a change.',
      'options.debugName': 'Name for the DevTools.',
    },
    returns: 'Read-only signal holding the computed value.',
    inputs: {
      price: 'Unit price.',
      quantity: 'Quantity.',
    },
    outputs: {
      'total()': 'price × quantity.',
    },
    whenUseful: [
      'Totals, filtered lists, formatted text – anything that follows entirely from other state.',
      'Instead of storing values twice and keeping them in sync manually.',
    ],
    onChange:
      'When `price` or `quantity` changes, `total` is marked as stale. The computation only runs on the next read – e.g. when the template renders – and exactly once, no matter how many inputs changed.',
    pitfalls: [
      'No side effects in a `computed` (HTTP, DOM, `set` on other signals). That is what `effect` is for.',
      'Only signals read during the *last* execution are dependencies. A signal behind an `if` check is only tracked once that branch is reached.',
    ],
    comparison: [
      {
        title: 'combineLatest + map',
        text: 'Conceptually equivalent to `combineLatest([a$, b$]).pipe(map(...))`, but synchronous, without a subscription and without the initial-value problem.',
      },
    ],
    tags: ['derive', 'memo', 'lazy', 'combineLatest'],
    compatStatement: '`computed` is declared without a preview or experimental tag in the version used.',
    code: {
      html: `<label>Price <input type="number" [value]="price()" (input)="price.set(+$any($event.target).value)"></label>
<label>Quantity <input type="number" [value]="quantity()" (input)="quantity.set(+$any($event.target).value)"></label>
<output>Total: {{ total() }}</output>`,
    },
  },

  effect: {
    summary: 'Runs code whenever the signals it reads change – for side effects outside the signal graph.',
    purpose: [
      'An `effect` reads signals and then does something that is *not* itself a signal value: logging, `localStorage`, drawing on a canvas, driving a library.',
      'With `onCleanup` you register cleanup work that runs before the next run and on destruction.',
    ],
    params: {
      effectFn: 'The effect function. Every signal read inside it is tracked.',
      options: 'Among others `injector`, if created outside an injection context.',
    },
    returns: 'Reference with `destroy()` to end the effect early.',
    inputs: {
      query: 'Signal that is read inside the effect.',
    },
    outputs: {
      'Log-Einträge': 'Each run writes an entry to the log.',
    },
    whenUseful: [
      'Synchronizing with non-signal APIs: `localStorage`, `document.title`, charts, analytics.',
      'Debug logging during development.',
    ],
    onChange:
      'The effect is not run immediately but scheduled. Component effects run during change detection, before the component is checked. Multiple changes up to that point lead to *one* run with the latest value.',
    pitfalls: [
      'Not a replacement for `computed`: values that follow from signals should be derived rather than copied into another signal via `effect`.',
      '`effect()` needs an injection context (constructor, field initializer) or the `injector` option.',
      'Intermediate values are lost if a signal changes several times before the effect runs.',
    ],
    comparison: [
      {
        title: 'subscribe / tap',
        text: 'Comparable to a `subscribe` on a combined observable – but dependencies are detected automatically and Angular takes care of cleanup.',
      },
    ],
    tags: ['side effect', 'cleanup', 'logging', 'sync'],
    compatStatement: '`effect` carries the tag `@publicApi 20.0` in the typings.',
    code: {
      ts: `import { Component, effect, signal } from '@angular/core';

@Component({ selector: 'app-search-log', templateUrl: './search-log.html' })
export class SearchLog {
  readonly query = signal('');
  readonly log = signal<string[]>([]);

  constructor() {
    effect(onCleanup => {
      const q = this.query();
      this.log.update(l => [...l, \`Effect running: "\${q}"\`]);
      onCleanup(() => console.log('Cleaning up before the next run'));
    });
  }
}`,
    },
  },

  linkedSignal: {
    summary: 'A writable signal that is automatically re-initialized when its source changes.',
    purpose: [
      '`linkedSignal` behaves like a `computed` that you can additionally overwrite with `set()`. When the source changes, the value is recomputed and the manual change is discarded.',
      'The long form (`source` + `computation`) gives you the previous value, so you can, for example, keep a selection that is still valid.',
    ],
    signatureLabels: ['Short form', 'Long form with source and previous value'],
    params: {
      computation: 'Short form: computes the value from other signals.',
      'options.source': 'Long form: the source whose change triggers a recomputation.',
      'options.computation': 'Long form: receives the source value and, optionally, the previous state.',
      'options.set': 'Optional hook that intercepts writes.',
    },
    returns: 'Writable signal that is reset when the source changes.',
    inputs: {
      options: 'Available shipping methods.',
      'selected.set()': 'Manual selection.',
    },
    outputs: {
      'selected()': 'Current selection – kept as long as it is valid.',
    },
    whenUseful: [
      'A selection in a list that has to be reset or validated when new options arrive.',
      'Form fields that start with a suggested value but remain editable.',
    ],
    onChange:
      'When the source changes, the value is recomputed on the next read – manual `set` values are overwritten. A `set` in between only applies until the next source change.',
    pitfalls: [
      'Without the long form, the user’s selection is lost on *every* source change – even if it would still be valid.',
      'Do not use it as a replacement for `effect` + `set` to synchronize two independent pieces of state.',
    ],
    comparison: [
      {
        title: 'computed + signal + effect',
        text: 'This used to be solved with a `signal` plus an `effect` that resets it when the source changes. `linkedSignal` does this without an effect and without intermediate state.',
      },
    ],
    tags: ['reset', 'selection', 'dependent', 'previous'],
    compatStatement: '`linkedSignal` carries the tag `@publicApi 20.0` in the typings.',
    code: {
      ts: `import { Component, linkedSignal, signal } from '@angular/core';

@Component({ selector: 'app-shipping', templateUrl: './shipping.html' })
export class Shipping {
  readonly options = signal(['Standard', 'Express', 'Pickup']);

  readonly selected = linkedSignal<string[], string>({
    source: this.options,
    computation: (opts, previous) =>
      previous && opts.includes(previous.value) ? previous.value : opts[0],
  });
}`,
      html: `@for (opt of options(); track opt) {
  <button [class.active]="opt === selected()" (click)="selected.set(opt)">{{ opt }}</button>
}
<p>Selection: {{ selected() }}</p>`,
    },
  },

  untracked: {
    summary: 'Reads signals without registering them as dependencies.',
    purpose: [
      '`untracked()` runs a function in a non-reactive context. Signals read inside it do not trigger a re-run later.',
      'Typical in effects: react to signal A, but merely “take along” the current value of B.',
    ],
    params: {
      nonReactiveReadsFn: 'Function whose signal reads are not tracked.',
    },
    returns: 'Return value of the function.',
    inputs: {
      user: 'Tracked – a change triggers the effect.',
      theme: 'Read with untracked – a change triggers nothing.',
    },
    outputs: {
      'Effekt-Läufe': 'Number of executions.',
    },
    whenUseful: [
      'Logging or analytics in an effect that include additional values which should not be reacted to.',
      'Calling third-party code in an effect that might read signals internally.',
    ],
    onChange:
      'Only changes to tracked signals reschedule the effect. The signal read with `untracked` is, however, read with its then-current value on the next run.',
    pitfalls: ['Put too much into `untracked` and you will wonder why the UI or effects do not update.'],
    tags: ['dependency', 'tracking', 'non-reactive'],
    compatStatement: '`untracked` is declared without a preview or experimental tag in the version used.',
    code: {
      ts: `import { Component, effect, signal, untracked } from '@angular/core';

@Component({ selector: 'app-greeter', templateUrl: './greeter.html' })
export class Greeter {
  readonly user = signal('Ada');
  readonly theme = signal('light');
  readonly runs = signal<string[]>([]);

  constructor() {
    effect(() => {
      const user = this.user();                 // tracked
      const theme = untracked(() => this.theme()); // not tracked
      untracked(() => this.runs.update(r => [...r, \`\${user} · \${theme}\`]));
    });
  }
}`,
      html: `<input [value]="user()" (input)="user.set($any($event.target).value)">
<button (click)="theme.set(theme() === 'light' ? 'dark' : 'light')">Theme: {{ theme() }}</button>
<p>Effect runs: {{ runs().length }}</p>`,
    },
  },

  toSignal: {
    summary: 'Turns an observable into a signal that always holds the most recently emitted value.',
    purpose: [
      '`toSignal()` subscribes to an observable immediately and stores every emitted value in the signal. The subscription is ended automatically when the injection context is destroyed.',
      'Without `initialValue`, the value is `undefined` until the first emission.',
    ],
    signatureLabels: [undefined, 'with initialValue', 'with requireSync'],
    params: {
      source: 'The source.',
      'options.initialValue': 'Value until the first emission.',
      'options.requireSync': 'Enforces a synchronous first emission (otherwise a runtime error).',
      'options.manualCleanup': 'Do not tie the subscription to DestroyRef.',
      'options.injector': 'For calls outside the injection context.',
    },
    returns: 'Read-only signal holding the latest value.',
    inputs: {
      'interval(ms)': 'Tick stream from RxJS.',
    },
    outputs: {
      'tick()': 'Most recently emitted value.',
    },
    whenUseful: [
      'Bringing existing observable APIs (router, HttpClient, forms) into signal-based templates.',
      'A replacement for the `async` pipe.',
    ],
    onChange: 'Every emission sets the signal value. Errors in the observable are thrown on the next read of the signal.',
    pitfalls: [
      'Every call creates a new subscription – do not call it in getters or templates.',
      'Without `initialValue`, the template has to handle `undefined`.',
    ],
    comparison: [
      {
        title: 'async pipe',
        text: '`{{ obs$ | async }}` subscribes in the template; `toSignal` also makes the value synchronously readable in TypeScript code.',
      },
    ],
    tags: ['observable', 'subscribe', 'interop', 'initialValue'],
    compatStatement: '`ToSignalOptions` carries the tag `@publicApi 20.0` in the typings.',
    code: {
      html: `<button (click)="running.set(!running())">{{ running() ? 'Pause' : 'Start' }}</button>
<p>Last value: {{ tick() }}</p>`,
    },
  },

  toObservable: {
    summary: 'Exposes a signal as an observable so you can apply RxJS operators to it.',
    purpose: [
      '`toObservable()` emits the current value on subscription and every change after that – propagated via an `effect`.',
      'This lets you apply operators such as `debounceTime`, `switchMap` or `distinctUntilChanged` to signal state.',
    ],
    params: {
      source: 'The signal whose values are emitted.',
      'options.injector': 'If outside the injection context.',
    },
    returns: 'Observable with the current value and all subsequent values.',
    inputs: {
      text: 'Input as a signal.',
    },
    outputs: {
      Emissionen: 'Values that reach the subscriber.',
    },
    whenUseful: ['Feeding signal state into existing RxJS pipelines (e.g. search query → HTTP with `switchMap`).'],
    onChange:
      'According to the typings documentation, values are propagated via an `effect` and therefore asynchronously: multiple `set` calls before the effect runs result in *one* emission with the latest value.',
    pitfalls: [
      'Not every intermediate change arrives – a Subject is better suited for that.',
      'Needs an injection context or `injector`.',
    ],
    tags: ['observable', 'pipe', 'operators', 'interop'],
    compatStatement: '`toObservable` carries the tag `@publicApi 20.0` in the typings.',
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
    // three synchronous changes → only the last value is emitted
    this.text.set('x'); this.text.set('y'); this.text.set('z');
  }
}`,
      html: `<input [value]="text()" (input)="text.set($any($event.target).value)">
<button (click)="burst()">Set 3× synchronously</button>
@for (v of received(); track $index) { <code>{{ v }}</code> }`,
    },
  },

  resource: {
    summary: 'Loads asynchronous data based on signal parameters and exposes value, status and error as signals.',
    purpose: [
      '`resource()` connects reactive parameters (`params`) to an asynchronous `loader` function. When the parameters change, it reloads and aborts the previous load via `AbortSignal`.',
      'The result is a `ResourceRef` with signals such as `value`, `status`, `error` and `isLoading`.',
    ],
    signatureLabels: [undefined, 'with defaultValue'],
    params: {
      'options.params': 'Reactive parameters. Without `params`, data is only reloaded on `reload()`.',
      'options.loader': 'Receives `{ params, abortSignal, previous }` and returns a promise.',
      'options.defaultValue': 'Value used while no loaded value is available.',
    },
    returns: 'Signals `value`, `status`, `error`, `isLoading` as well as `reload()`, `set()`, `destroy()`.',
    inputs: {
      userId: 'Parameter that triggers loading.',
    },
    outputs: {
      'status()': "'idle' | 'error' | 'loading' | 'reloading' | 'resolved' | 'local'",
      'value()': 'Loaded value.',
    },
    whenUseful: ['Loading detail data for a selected ID.', 'Showing loading and error states without your own boilerplate.'],
    onChange:
      'A parameter change aborts the running loader (`abortSignal`), sets the status to `loading` and calls the loader with the new parameters.',
    pitfalls: [
      'According to the typings, `resource` is meant for *read* operations: aborts could stop mutations midway.',
      '`value()` throws in the error state – check `hasValue()` or `status()` first.',
    ],
    comparison: [
      {
        title: 'switchMap',
        text: 'Similar to `params$.pipe(switchMap(p => load(p)))` – including cancellation, but with status signals instead of your own loading flags.',
      },
    ],
    tags: ['loading', 'status', 'loader', 'abort', 'reload'],
    compatStatement: '`resource` carries the tag `@publicApi 22.0` in the typings.',
    code: {
      html: `<button (click)="userId.update(id => id + 1)">Next user</button>
<p>Status: {{ user.status() }}</p>
@if (user.hasValue()) { <p>{{ user.value().name }}</p> }`,
    },
  },
};
