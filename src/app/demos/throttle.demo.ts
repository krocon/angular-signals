import { ChangeDetectionStrategy, Component, Injector, Signal, computed, effect, inject, signal, untracked } from '@angular/core';
import { throttleSignal } from '@ddtmm/angular-signal-generators';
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
        <button type="button" class="btn btn-big" (click)="click()">Klick! <span class="btn-count">{{ clicks() }}</span></button>
        <label class="field">
          <span class="field-label">Zeitfenster <code>throttleTime</code></span>
          <input type="range" min="200" max="2000" step="100" [value]="windowMs()" (input)="windowMs.set(+$any($event.target).value)">
          <span class="field-value">{{ windowMs() }} ms</span>
        </label>
        <div class="toggles">
          <label class="check"><input type="checkbox" [checked]="leading()" (change)="leading.set($any($event.target).checked)"> leading</label>
          <label class="check"><input type="checkbox" [checked]="trailing()" (change)="trailing.set($any($event.target).checked)"> trailing</label>
        </div>
        <p class="demo-note">Ändern von leading/trailing erzeugt das Signal mit den neuen Optionen neu.</p>
      </div>
      <div class="demo-output">
        <div class="pair">
          <div><span class="stat-label">clicks()</span><output class="stat stat-sm">{{ clicks() }}</output></div>
          <div><span class="stat-label">throttled()</span><output class="stat stat-sm is-accent">{{ throttled()() }}</output></div>
        </div>
        <p class="demo-note">Klicke schnell hintereinander: oben zählt jeder Klick, unten höchstens ein Wert pro {{ windowMs() }} ms.</p>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
    <app-marble-timeline [ctrl]="marble" />
  `,
})
export class ThrottleDemo {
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
    { label: 'throttleSignal', caption: `throttleSignal(clicks, ms, { leading, trailing })`, value: () => `${this.windowMs()} ms · L:${this.leading() ? 'an' : 'aus'} T:${this.trailing() ? 'an' : 'aus'}`, kind: 'transform' as const },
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
    hint: 'Die erste Änderung eines Fensters geht sofort durch (leading), die letzte unterdrückte am Fensterende (trailing).',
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
        const kind = gap < 40 ? 'leading: erste Änderung im Fenster sofort ausgegeben' : 'trailing: zuletzt unterdrückter Wert am Fensterende ausgegeben';
        this.recorder.record('throttled', v, `${kind} → ${v}.`);
      });
    });
  }

  click() {
    this.clicks.update(c => c + 1);
    this.lastClickAt = this.recorder.elapsed();
    this.recorder.record('clicks', this.clicks(), `Klick Nr. ${this.clicks()}`);
  }
}
