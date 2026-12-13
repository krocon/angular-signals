import { EnMap } from './types';

export const EN_STATE: EnMap = {
  historySignal: {
    summary: 'A signal with built-in history: `undo()`, `redo()` and signals for `canUndo`/`canRedo`.',
    purpose: [
      'The writable variant remembers every value you set (by default up to 100). `undo()` restores the previous value, `redo()` the one that was undone.',
      'According to the docs, a new `set` after an `undo` discards the redo history. Values considered equal (`equal`) are not recorded.',
    ],
    signatureLabels: ['writable', 'from a source'],
    params: {
      'initialValue / source': 'Initial value or observed source.',
      'options.limit': 'Maximum number of stored previous values. Default: 100.',
      'options.equal': 'Equal values are not recorded.',
    },
    returns: '`undo()`, `redo()`, `clearHistory()`, `canUndo`, `canRedo` as well as `set`/`update`.',
    inputs: {
      'text.set()': 'New value.',
      'undo() / redo()': 'Navigate the history.',
    },
    outputs: {
      'text()': 'Current value.',
      'canUndo() / canRedo()': 'Whether navigation is possible.',
    },
    whenUseful: ['Editors, drawing canvases, forms with undo.'],
    onChange: '`set` pushes the old value onto the undo stack and clears the redo stack. `undo()`/`redo()` move values between the stacks and return `true` if something was restored.',
    pitfalls: [
      'In the source variant, an effect watches the source: according to the docs, several synchronous changes may be coalesced.',
      'Every keystroke is an entry – combine with `debounceSignal` if needed.',
    ],
    tags: ['undo', 'redo', 'undo history', 'history'],
  },
  sequenceSignal: {
    summary: 'Steps through a sequence of values with `next()` and starts over at the end.',
    purpose: [
      '`sequenceSignal` accepts arrays, strings, iterables or a custom “cursor”. `next(n)` moves `n` steps ahead (backwards, too), `reset()` goes back to the start.',
      '`set(value)` jumps to the next matching element and, according to the docs, throws if it does not occur.',
    ],
    params: {
      'sequence': 'ArrayLike, Iterable or cursor – also as a signal.',
      'options.disableAutoReset': 'Do not start over automatically at the end.',
    },
    returns: 'Signal with `next()`, `reset()`, `set()`, `update()`.',
    inputs: { 'next(step)': 'Steps forward/backward.' },
    outputs: { 'light()': 'Current element.' },
    whenUseful: ['Traffic-light/state cycles, carousels, tab rotation.', 'Combined with `timerSignal` for automatic sequences.'],
    onChange: '`next()` moves the cursor and sets the new element as the value. At the end, it continues from the start unless `disableAutoReset` is set.',
    pitfalls: ['`set` with a value that is not in the sequence throws an error.'],
    tags: ['sequence', 'cycle', 'next', 'cursor', 'iterate'],
    code: {
      ts: `import { Component } from '@angular/core';
import { sequenceSignal } from '@ddtmm/angular-signal-generators';

@Component({ selector: 'app-traffic-light', templateUrl: './traffic-light.html' })
export class TrafficLight {
  readonly light = sequenceSignal(['red', 'red-amber', 'green', 'amber']);
}`,
      html: `<p>Traffic light: {{ light() }}</p>
<button (click)="light.next(-1)">Back</button>
<button (click)="light.next()">Next</button>
<button (click)="light.reset()">Reset</button>`,
    },
  },
  liftSignal: {
    summary: 'Lifts methods of the value (e.g. `push`, `filter`) directly onto the signal – every change produces a new value.',
    purpose: [
      '`liftSignal(value, updaters, mutators)` creates a writable signal with additional methods. *Updaters* are methods that return a new value (e.g. `filter`), *mutators* modify the value (e.g. `push`).',
      'According to the docs, the value is cloned before a mutator runs (`structuredClone` or `Object.assign`) so that Angular sees a new reference.',
    ],
    params: {
      'valueSource': 'Initial value or an existing WritableSignal.',
      'updaters': 'Names of methods that return a new value.',
      'mutators': 'Names of methods that modify the value.',
      'options.cloneFn': 'Custom clone function.',
    },
    returns: 'WritableSignal plus the lifted methods.',
    inputs: { 'push / pop / filter': 'Lifted array methods.' },
    outputs: { 'list()': 'Current array (always a new reference).' },
    whenUseful: ['Update lists and objects ergonomically without writing `update(a => [...a, x])` every time.'],
    onChange: 'A mutator clones the current value, calls the method on the clone and sets the clone. An updater calls the method and sets the result.',
    pitfalls: [
      'Cloning takes time for large structures.',
      'You don\'t get the methods\' return values back (e.g. from `pop`) – the lifted methods return `void`.',
    ],
    tags: ['array', 'methods', 'push', 'mutate', 'immutable'],
    code: {
      html: `<button (click)="list.push(list().length + 1)">push</button>
<button (click)="list.pop()">pop</button>
<button (click)="list.filter(n => n % 2 === 0)">filter even</button>
<p>{{ list().join(', ') }}</p>`,
    },
  },
  tweenSignal: {
    summary: 'Moves a numeric value to its new target over a fixed duration with easing.',
    purpose: [
      'On every change, `tweenSignal` interpolates from the current value to the new one – frame by frame via `requestAnimationFrame`. Numbers, number arrays and records of numbers work without a custom interpolator.',
      'Options: `duration`, `easing` and `delay`. Easing functions live under `@ddtmm/angular-signal-generators/easings`.',
    ],
    signatureLabels: ['numeric', 'any type with interpolator'],
    params: {
      'source': 'Initial value (writable) or source (read-only).',
      'options.duration': 'Duration in ms. Default in the source code: 400.',
      'options.easing': 'Distorts the progress (0…1).',
      'options.delay': 'Delay before the start.',
    },
    returns: 'With `setOptions`; the writable variant also has `set(value, oneTimeOptions?)`.',
    inputs: { 'target': 'Target value.' },
    outputs: { 'tweened()': 'Animated intermediate value.' },
    whenUseful: ['Counting numbers up, progress bars, chart transitions, positions.'],
    onChange: 'A new target value starts an interpolation from the currently displayed value. Each frame sets the intermediate value; after `duration`, the target is reached.',
    pitfalls: [
      'For non-numeric values, an `interpolator` is required.',
      'With “reduce motion” enabled, the duration should be set to 0 – the demo does this.',
    ],
    tags: ['tween', 'easing', 'animation', 'duration', 'interpolation'],
  },
  springSignal: {
    summary: 'Moves a numeric value to its target with spring physics – controlled by stiffness and damping.',
    purpose: [
      'Instead of a fixed duration, `springSignal` simulates a spring: `stiffness` determines how fast it pulls, `damping` how strongly oscillations are slowed down.',
      '`clamp` keeps the value between start and target, `precision` determines when the animation counts as finished.',
    ],
    signatureLabels: ['numeric', 'any type with interpolator'],
    params: {
      'source': 'Initial value or source.',
      'options.stiffness': 'The higher, the faster and stronger the rebound. Default in the source code: 100.',
      'options.damping': 'The higher, the less movement. Default in the source code: 3.',
      'options.clamp': 'Stay within start/target.',
      'options.precision': 'Threshold for “done”.',
    },
    returns: 'With `setOptions`; writable variant with `set(value, oneTimeOptions?)`.',
    inputs: { 'x.set(value)': 'Target position.' },
    outputs: { 'x()': 'Current position.' },
    whenUseful: ['Natural-feeling UI motion: drag release, cursor followers, toggles.'],
    onChange: 'A new target changes the spring force; each frame computes a new position from velocity and force until velocity and distance fall below `precision`.',
    pitfalls: ['High stiffness with low damping keeps oscillating for a long time.'],
    tags: ['spring', 'physics', 'stiffness', 'damping'],
  },
};
