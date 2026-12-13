import { EnMap } from './types';

export const EN_TRANSFORM: EnMap = {
  mapSignal: {
    summary: 'Maps one or more signal values through a selector – or transforms every written value immediately.',
    purpose: [
      'With multiple sources (`mapSignal(a, b, (a, b) => …)`) it creates a read-only signal. According to the docs, *all* values are re-read, even if the selector uses only some of them – a difference from `computed`.',
      'With an initial value (`mapSignal(1, x => x + 1)`) it creates a writable signal: you write the input value, and reading returns the mapped value. The raw value is available via `.input`.',
    ],
    signatureLabels: ['from sources (read-only)', 'from an initial value (writable)'],
    params: {
      '...inputs': 'One or more sources.',
      selector: 'Maps the values to the result.',
      initialValue: 'Writable variant: initial input value.',
      'options.equal': 'Equality of the result.',
    },
    returns: '`MapSignal` has `set`, `update`, `asReadonly` and `input`.',
    inputs: {
      'celsius.set()': 'Input value in °C (writable variant).',
      'a, b': 'Two sources (source variant).',
    },
    outputs: {
      'celsius()': 'Mapped value in °F.',
      'sum()': 'a + b.',
    },
    whenUseful: [
      'Normalize input (trimming, units, parsing) right when it is written.',
      'Combine several signals with one clear function.',
    ],
    onChange:
      'Writable variant: `set(x)` sets the input value, and the selector computes the output value. Source variant: when a source changes, the selector is called with all current values.',
    pitfalls: [
      '`set` expects the *input type*, while reading returns the *output type*. To display the raw value, use `.input()`.',
    ],
    comparison: [
      {
        title: 'computed',
        text: '`computed(() => a() + b())` reads only the signals the function actually calls. `mapSignal` always reads all sources passed to it.',
      },
    ],
    tags: ['map', 'selector', 'combine', 'convert'],
    code: {
      ts: `import { Component } from '@angular/core';
import { mapSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-temperature', templateUrl: './temperature.html' })
export class Temperature {
  // set() takes °C, reading returns °F
  readonly fahrenheit = mapSignal<number, number>(20, (c: number) => Math.round((c * 9 / 5 + 32) * 10) / 10);
}`,
    },
  },
  reduceSignal: {
    summary: 'Every written value is combined with the previous state through a reducer function.',
    purpose: [
      '`reduceSignal(initial, (prior, current) => next)` works like `Array.reduce` over time: `set(x)` does not replace the value but calls the reducer with the previous value and `x`.',
      'The input type (`U`) may differ from the state type (`T`) – e.g. actions that modify a state.',
    ],
    signatureLabels: [undefined, 'with its own input type'],
    params: {
      initialValue: 'Initial state.',
      callbackFn: 'Reducer: combines the state with the new input value.',
    },
    returns: 'Signal with `set(value: U)`, `update(fn)` and `asReadonly()`.',
    inputs: {
      'total.set(amount)': 'Amount to be applied.',
    },
    outputs: {
      'total()': 'Running total.',
    },
    whenUseful: ['Running totals, counters, event logs.', 'Small state machines driven by actions.'],
    onChange: '`set(x)` immediately calls `callbackFn(prior, x)`; the result becomes the new value.',
    pitfalls: ['Here `set` means “apply the input”, not “replace the value” – make this clear within your team.'],
    comparison: [
      {
        title: 'scan',
        text: 'Equivalent to `amount$.pipe(scan((sum, x) => sum + x, 0))`.',
      },
    ],
    tags: ['reduce', 'accumulate', 'sum', 'reducer'],
    code: {
      html: `<button (click)="total.set(5)">+5</button>
<button (click)="total.set(-3)">−3</button>
<p>Total: {{ total() }}</p>`,
    },
  },
  filterSignal: {
    summary: 'A writable signal that only accepts values that pass a filter function.',
    purpose: [
      '`filterSignal(initial, fn)` applies `set`/`update` only if `fn(value)` returns `true`. Other values are ignored and the old value remains.',
      'With a type guard function, the output type can be narrower than the input type.',
    ],
    signatureLabels: ['with type guard', undefined],
    params: {
      initialValue: 'Initial value (should pass the filter).',
      filterFn: 'Decides whether a value is accepted.',
    },
    returns: 'Signal with `set`, `update`, `asReadonly`.',
    inputs: {
      'even.set(n)': 'Any number.',
    },
    outputs: {
      'even()': 'Last even number.',
    },
    whenUseful: [
      'Accept only valid input (range, format).',
      'Hide invalid intermediate states of a form field.',
    ],
    onChange: 'If the value passes the filter, it is set; otherwise nothing happens – not even a notification.',
    pitfalls: [
      'There is no feedback about rejected values. To show “invalid”, you also need the raw value.',
    ],
    comparison: [
      {
        title: 'filter',
        text: 'Like `filter(fn)` in a pipe – but the last valid value stays synchronously readable.',
      },
    ],
    tags: ['filter', 'validation', 'guard', 'typeguard'],
    code: {
      ts: `import { Component, signal } from '@angular/core';
import { filterSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-even', templateUrl: './even.html' })
export class EvenOnly {
  readonly raw = signal(2);
  readonly even = filterSignal<number>(2, (n: number) => n % 2 === 0);

  write(n: number) {
    this.raw.set(n);
    this.even.set(n); // odd numbers are discarded
  }
}`,
      html: `<input type="number" [value]="raw()" (input)="write(+$any($event.target).value)">
<p>Filtered: {{ even() }}</p>`,
    },
  },
  nestSignal: {
    summary: 'Recursively resolves signals nested in objects, arrays, Maps or Sets to their values.',
    purpose: [
      '`nestSignal` takes a structure that contains signals somewhere and returns the same structure with the current values. When an inner signal changes, the overall value changes.',
      'According to the typings, the value type `NestSignalValue<T>` recursively replaces signals with their value types.',
    ],
    signatureLabels: ['from a source', 'from an initial value'],
    params: {
      'source / initialValue': 'Structure containing signals.',
      'options.ignoreErrors': 'Catch errors; the value then becomes `undefined`.',
    },
    returns: 'Structure with resolved values.',
    inputs: {
      'name, age': 'Inner signals of an object.',
    },
    outputs: {
      'resolved()': 'Object with values instead of signals.',
    },
    whenUseful: ['Snapshots of signal structures for logging, serialization or debug displays.'],
    onChange: 'Every change of an inner signal produces a new resolved overall value.',
    pitfalls: [
      'Large structures are resolved again on every change – do not use this in the hot path for very large trees.',
    ],
    tags: ['nested', 'resolve', 'object', 'deep'],
    code: {
      html: `<input [value]="name()" (input)="name.set($any($event.target).value)">
<button (click)="age.update(a => a + 1)">Birthday</button>
<pre>{{ resolved() | json }}</pre>`,
    },
  },
};
