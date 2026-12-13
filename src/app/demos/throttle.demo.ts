import { ChangeDetectionStrategy, Component, Injector, Signal, computed, effect, inject, signal, untracked } from '@angular/core';
import { throttleSignal } from '@ddtmm/angular-signal-generators';
import { tr } from '../core/i18n';
import { queryParamSignal } from '../core/url-state';
import { MarbleController, MarbleRecorder, ScenarioStep } from '../shared/marble';
import { MarbleTimeline } from '../shared/marble-timeline';
import { SignalFlow } from '../shared/signal-flow';

@Component({
  selector: 'demo-throttle',
  imports: [SignalFlow, MarbleTimeline],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <button type="button" class="btn btn-big" (click)="click()">{{ tr('Klick!', 'Click!') }} <span class="btn-count">{{ clicks() }}</span></button>
        <label class="field">
          <span class="field-label">{{ tr('Zeitfenster', 'Time window') }} <code>throttleTime</code></span>
          <input type="range" min="200" max="2000" step="100" [value]="windowMs()" (input)="windowMs.set(+$any($event.target).value)">
          <span class="field-value">{{ windowMs() }} ms</span>
        </label>
        <div class="toggles">
          <label class="check"><input type="checkbox" [checked]="leading()" (change)="leading.set($any($event.target).checked)"> leading</label>
          <label class="check"><input type="checkbox" [checked]="trailing()" (change)="trailing.set($any($event.target).checked)"> trailing</label>
        </div>
        <p class="demo-note">{{ tr('Ändern von leading/trailing erzeugt das Signal mit den neuen Optionen neu.', 'Changing leading/trailing recreates the signal with the new options.') }}</p>
      </div>
      <div class="demo-output">
        <div class="pair">
          <div><span class="stat-label">clicks()</span><output class="stat stat-sm">{{ clicks() }}</output></div>
          <div><span class="stat-label">throttled()</span><output class="stat stat-sm is-accent">{{ throttled()() }}</output></div>
        </div>
        <p class="demo-note">{{ tr('Klicke schnell hintereinander: oben zählt jeder Klick, unten höchstens ein Wert pro ', 'Click rapidly: clicks() counts every click, throttled() emits at most one value per ') }}{{ windowMs() }} ms.</p>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
    <app-marble-timeline [ctrl]="marble" />
  `,
})
export class ThrottleDemo {
  readonly tr = tr;
  private readonly injector = inject(Injector);
  readonly clicks = signal(0);
  readonly windowMs = queryParamSignal('window', 1000);
  readonly leading = queryParamSignal('leading', true);
  readonly trailing = queryParamSignal('trailing', true);

  /** Options are read on creation, so a new throttled signal is created when they change. */
  readonly throttled = computed<Signal<number>>(() => {
    const leading = this.leading();
    const trailing = this.trailing();
    // creating a signal that uses effects must happen outside the reactive context
    return untracked(() => throttleSignal(this.clicks, this.windowMs, { leading, trailing, injector: this.injector }));
  });

  readonly flow = [
    { label: 'clicks', value: () => this.clicks(), kind: 'input' as const },
    { label: 'throttleSignal', caption: `throttleSignal(clicks, ms, { leading, trailing })`, value: () => `${this.windowMs()} ms · L:${this.leading() ? tr('an', 'on') : tr('aus', 'off')} T:${this.trailing() ? tr('an', 'on') : tr('aus', 'off')}`, kind: 'transform' as const },
    { label: 'throttled', value: () => this.throttled()(), kind: 'output' as const },
  ];

  readonly recorder = new MarbleRecorder(
    [
      { id: 'clicks', label: 'clicks', kind: 'input', options: ['+1'] },
      { id: 'throttled', label: 'throttled', kind: 'output' },
    ],
    () => ({ clicks: this.clicks(), throttled: this.throttled()() }),
  );

  readonly marble: MarbleController = {
    recorder: this.recorder,
    hint: () =>
      tr(
        'Die erste Änderung eines Fensters geht sofort durch (leading), die letzte unterdrückte am Fensterende (trailing).',
        'The first change in a window passes through immediately (leading), the last suppressed one at the end of the window (trailing).',
      ),
    scenario: signal<ScenarioStep[]>(
      [100, 250, 400, 550, 700, 850, 1000, 1150, 1300, 2600, 2750].map(t => ({ t, lane: 'clicks', value: '+1' })),
    ),
    reset: () => {
      this.clicks.set(0);
      this.recorder.restart();
    },
    apply: () => this.click(),
    settleMs: () => this.windowMs() + 400,
  };

  private lastClickAt = -1;

  constructor() {
    this.recorder.restart();
    effect(() => {
      const v = this.throttled()();
      untracked(() => {
        const gap = this.recorder.elapsed() - this.lastClickAt;
        const leading = gap < 40;
        this.recorder.record('throttled', v, () =>
          leading
            ? tr(`leading: erste Änderung im Fenster sofort ausgegeben → ${v}.`, `leading: first change in the window emitted immediately → ${v}.`)
            : tr(`trailing: zuletzt unterdrückter Wert am Fensterende ausgegeben → ${v}.`, `trailing: last suppressed value emitted at the end of the window → ${v}.`),
        );
      });
    });
  }

  click() {
    this.clicks.update(c => c + 1);
    this.lastClickAt = this.recorder.elapsed();
    const n = this.clicks();
    this.recorder.record('clicks', n, () => tr(`Klick Nr. ${n}`, `Click #${n}`));
  }
}
