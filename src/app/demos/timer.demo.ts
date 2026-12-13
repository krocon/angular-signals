import { ChangeDetectionStrategy, Component, effect, signal, untracked } from '@angular/core';
import { timerSignal } from '@ddtmm/angular-signal-generators';
import { queryParamSignal } from '../core/url-state';
import { MarbleController, MarbleRecorder, ScenarioStep } from '../shared/marble';
import { MarbleTimeline } from '../shared/marble-timeline';
import { SignalFlow } from '../shared/signal-flow';

const ACTIONS = ['pause', 'resume', 'restart'] as const;
type Action = (typeof ACTIONS)[number];

@Component({
  selector: 'demo-timer',
  imports: [SignalFlow, MarbleTimeline],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <label class="field">
          <span class="field-label">Intervall <code>interval</code></span>
          <input type="range" min="200" max="2000" step="100" [value]="interval()" (input)="interval.set(+$any($event.target).value)">
          <span class="field-value">{{ interval() }} ms</span>
        </label>
        <div class="btn-row">
          <button type="button" class="btn" (click)="act('pause')" [disabled]="timer.state() !== 'running'">❚❚ pause()</button>
          <button type="button" class="btn" (click)="act('resume')" [disabled]="timer.state() !== 'paused'">▶ resume()</button>
          <button type="button" class="btn btn-ghost" (click)="act('restart')">↺ restart()</button>
        </div>
      </div>
      <div class="demo-output">
        <div class="pair">
          <div><span class="stat-label">timer()</span><output class="stat is-accent">{{ timer() }}</output></div>
          <div><span class="stat-label">timer.state()</span><output class="stat stat-sm"><span class="state-pill" [attr.data-state]="timer.state()">{{ timer.state() }}</span></output></div>
        </div>
        <div class="tick-bar" aria-hidden="true">
          @for (i of dots; track i) { <span [class.on]="i < (timer() % 10)"></span> }
        </div>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
    <app-marble-timeline [ctrl]="marble" />
  `,
})
export class TimerDemo {
  readonly interval = queryParamSignal('interval', 1000);
  readonly timer = timerSignal(this.interval, this.interval);
  readonly dots = Array.from({ length: 10 }, (_, i) => i);

  readonly flow = [
    { label: 'interval', value: () => this.interval(), kind: 'input' as const },
    
    { label: 'timerSignal', caption: 'timerSignal(interval, interval)', value: () => `${this.timer.state()} · alle ${this.interval()} ms`, kind: 'transform' as const },
    { label: 'timer', value: () => this.timer(), kind: 'output' as const },
    { label: 'timer.state', value: () => this.timer.state(), kind: 'output' as const },
  ];

  readonly recorder = new MarbleRecorder(
    [
      { id: 'control', label: 'Steuerung', kind: 'input', keepDuplicates: true, options: [...ACTIONS] },
      { id: 'timer', label: 'timer', kind: 'output' },
    ],
    () => ({ timer: this.timer() }),
  );

  readonly marble: MarbleController = {
    recorder: this.recorder,
    hint: 'Oben die Steuerbefehle, unten jeder Tick. Während der Pause entstehen keine Ticks; resume() setzt mit der Restzeit fort.',
    scenario: signal<ScenarioStep[]>([
      { t: 0, lane: 'control', value: 'restart' },
      { t: 2600, lane: 'control', value: 'pause' },
      { t: 4000, lane: 'control', value: 'resume' },
    ]),
    reset: () => {
      this.timer.pause();
      this.recorder.restart();
    },
    apply: step => this.act(step.value as Action),
    settleMs: () => Math.max(2000, this.interval() * 2.5),
  };

  private lastTickAt = 0;

  constructor() {
    this.recorder.restart();
    effect(() => {
      const v = this.timer();
      untracked(() => {
        const now = this.recorder.elapsed();
        const gap = Math.round(now - this.lastTickAt);
        this.lastTickAt = now;
        this.recorder.record('timer', v, v === 0 ? 'Zähler steht auf 0 (Neustart).' : `Tick Nr. ${v} – ${gap} ms nach der letzten Änderung.`);
      });
    });
  }

  act(action: Action) {
    const notes: Record<Action, string> = {
      pause: 'pause(): Restzeit wird gemerkt, keine Ticks mehr.',
      resume: 'resume(): läuft mit der gemerkten Restzeit weiter.',
      restart: 'restart(): Zähler beginnt von vorn.',
    };
    this.timer[action]();
    this.recorder.record('control', action, notes[action]);
  }
}
