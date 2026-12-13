import { EnMap } from './types';

export const EN_TIMING: EnMap = {
  debounceSignal: {
    summary: 'Takes on a new value only after a given amount of time has passed since the last change.',
    purpose: [
      '`debounceSignal` comes in two forms: from a reactive source it creates a read-only, delayed signal. From an initial value it creates a writable signal whose `set`/`update` become visible with a delay.',
      'Every new change restarts the waiting period. Only once things stay quiet does the last value appear.',
    ],
    signatureLabels: ['from a source (read-only)', 'from an initial value (writable)'],
    params: {
      'source / initialValue': 'Signal, function or Observable – or an initial value for the writable variant.',
      debounceTime: 'Quiet period in milliseconds. Can itself be a signal.',
      'options.injector': 'When not created in an injection context.',
    },
    returns: '`DebouncedSignal` = signal plus `set`, `update`, `asReadonly`.',
    inputs: {
      query: 'Immediate input value.',
      delay: 'Quiet period in ms (as a signal).',
    },
    outputs: {
      'debounced()': 'Value after the quiet period.',
    },
    whenUseful: ['Search fields: only search after a pause in typing.', 'Saving drafts, validation, resize calculations.'],
    onChange:
      'Every change of the source (re)starts a timer. When it expires without another change arriving, the current source value is written to the output signal. Intermediate values never appear in the output.',
    pitfalls: [
      'The source variant observes the source via an `effect` – it needs an injection context or an `injector`.',
      'Under continuous firing (e.g. typing without a pause) no new value appears at all. For regular intermediate updates, use `throttleSignal`.',
    ],
    comparison: [
      {
        title: 'debounceTime',
        text: 'Equivalent to `source$.pipe(debounceTime(ms))`, but always provides a synchronously readable value.',
      },
    ],
    tags: ['debounce', 'search', 'input', 'delay'],
    code: {
      html: `<input [value]="query()" (input)="query.set($any($event.target).value)">
<input type="range" min="100" max="2000" step="100"
       [value]="delay()" (input)="delay.set(+$any($event.target).value)">
<p>Immediate: {{ query() }}</p>
<p>Debounced: {{ debounced() }}</p>`,
    },
  },
  throttleSignal: {
    summary: 'Lets at most one new value through per time window – at the start and/or at the end, as you choose.',
    purpose: [
      '`throttleSignal` limits how often a value changes. `throttleTime` is the minimum time between emitted values.',
      'With `leading` (default `true`) the first change of a time window is emitted immediately; with `trailing` (default `true`) the last suppressed value is emitted at the end of the window.',
    ],
    signatureLabels: ['from a source (read-only)', 'from an initial value (writable)'],
    params: {
      'source / initialValue': 'Source or initial value.',
      throttleTime: 'Minimum interval in ms between emissions, also as a signal.',
      'options.leading': 'Emit the first change in the time window immediately. Default: true.',
      'options.trailing': 'Emit the last suppressed value at the end of the window. Default: true.',
      'options.injector': 'When not created in an injection context.',
    },
    returns: '`ThrottledSignal` = signal plus `set`, `update`, `asReadonly`.',
    inputs: {
      clicks: 'Counter that is incremented on every click.',
      'leading / trailing': 'Throttling options.',
    },
    outputs: {
      'throttled()': 'Throttled counter value.',
    },
    whenUseful: [
      'Scroll and pointer positions, progress indicators.',
      'Live previews that should update regularly, but not on every keystroke.',
    ],
    onChange:
      'If a change arrives outside a running window, it is emitted immediately (with `leading`) and a window begins. Changes within the window are collected; at the end, the last of them is emitted (with `trailing`).',
    pitfalls: [
      'With `leading: false` and `trailing: false` no value ever gets through.',
      'Options are read at creation time; to toggle them, the signal must be recreated (which is exactly what the demo does).',
    ],
    comparison: [
      {
        title: 'throttleTime',
        text: 'Equivalent to `throttleTime(ms, undefined, { leading, trailing })` from RxJS.',
      },
    ],
    tags: ['throttle', 'rate limit', 'leading', 'trailing', 'scroll'],
    code: {
      html: `<button (click)="clicks.update(c => c + 1)">Click ({{ clicks() }})</button>
<p>Throttled: {{ throttled() }}</p>`,
    },
  },
  timerSignal: {
    summary: 'A signal that counts up after a delay and optionally at intervals – with pause, resume and restart.',
    purpose: [
      '`timerSignal(timerTime, intervalTime)` emits the first tick after `timerTime` ms and then every `intervalTime` ms. Without an interval it is a one-shot timer.',
      'The value is the number of ticks or – with `selector` – a value computed from it. `state` shows `running`, `paused`, `stopped` or `destroyed`.',
    ],
    signatureLabels: [undefined, 'with selector'],
    params: {
      timerTime: 'Time until the first tick in ms.',
      intervalTime: 'Interval between further ticks; without a value, a one-shot timer.',
      'options.stopped': 'The timer does not start automatically.',
      'options.selector': 'Maps the tick count to the output value.',
      'options.missedTickBehavior': 'How missed ticks are handled. Default: discard.',
    },
    returns: 'Signal plus `pause()`, `resume()`, `restart()` and `state`.',
    inputs: {
      interval: 'Interval in ms.',
      'pause/resume/restart': 'Timer controls.',
    },
    outputs: {
      'timer()': 'Number of ticks.',
      'timer.state()': 'State of the timer.',
    },
    whenUseful: ['Countdowns, polling intervals, slideshows, time displays.'],
    onChange:
      'On every tick the counter is incremented and the new value is set (via `selector`). `pause()` remembers the remaining time, `resume()` continues with it, `restart()` starts over.',
    pitfalls: [
      'Outside the browser, the timer starts stopped by default according to the typings.',
      'Browsers throttle timers in background tabs; `missedTickBehavior` determines how missed ticks are counted.',
    ],
    comparison: [
      {
        title: 'timer(due, period)',
        text: 'Like `timer(500, 1000)` from RxJS – but with built-in pause and a readable status.',
      },
    ],
    tags: ['interval', 'countdown', 'pause', 'resume', 'ticks'],
    code: {
      html: `<p>Ticks: {{ timer() }} · Status: {{ timer.state() }}</p>
<button (click)="timer.pause()">Pause</button>
<button (click)="timer.resume()">Resume</button>
<button (click)="timer.restart()">Restart</button>`,
    },
  },
};
