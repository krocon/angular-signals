import { ChangeDetectionStrategy, Component, effect, signal, untracked } from '@angular/core';
import { debounceSignal } from '@ddtmm/angular-signal-generators';
import { tr } from '../core/i18n';
import { queryParamSignal } from '../core/url-state';
import { MarbleController, MarbleRecorder, ScenarioStep } from '../shared/marble';
import { MarbleTimeline } from '../shared/marble-timeline';
import { SignalFlow } from '../shared/signal-flow';

@Component({
  selector: 'demo-debounce',
  imports: [SignalFlow, MarbleTimeline],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <label class="field">
          <span class="field-label">{{ tr('Suchbegriff', 'Search term') }} <code>query</code></span>
          <input type="text" [placeholder]="tr('Tippe schnell und mach dann eine Pause …', 'Type fast, then pause …')" [value]="query()" (input)="type($any($event.target).value)">
        </label>
        <label class="field">
          <span class="field-label">{{ tr('Ruhezeit', 'Quiet time') }} <code>delay</code></span>
          <input type="range" min="100" max="2000" step="100" [value]="delay()" (input)="delay.set(+$any($event.target).value)">
          <span class="field-value">{{ delay() }} ms</span>
        </label>
      </div>
      <div class="demo-output">
        <div class="pair">
          <div><span class="stat-label">query() – {{ tr('sofort', 'immediate') }}</span><output class="stat stat-sm">{{ query() || '∅' }}</output></div>
          <div><span class="stat-label">debounced() – {{ tr('nach Pause', 'after pause') }}</span><output class="stat stat-sm is-accent">{{ debounced() || '∅' }}</output></div>
        </div>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
    <app-marble-timeline [ctrl]="marble" />
  `,
})
export class DebounceDemo {
  readonly tr = tr;
  readonly query = signal('');
  readonly delay = queryParamSignal('delay', 500);
  readonly debounced = debounceSignal(this.query, this.delay);

  readonly flow = [
    { label: 'query', value: () => this.query(), kind: 'input' as const },
    { label: 'delay', value: () => this.delay(), kind: 'input' as const },
    { label: 'debounceSignal', caption: 'debounceSignal(query, delay)', value: () => (this.query() === this.debounced() ? tr('ruhig', 'idle') : tr('wartet …', 'waiting …')), kind: 'transform' as const },
    { label: 'debounced', value: () => this.debounced(), kind: 'output' as const },
  ];

  readonly recorder = new MarbleRecorder(
    [
      { id: 'query', label: 'query', kind: 'input' },
      { id: 'debounced', label: 'debounced', kind: 'output' },
    ],
    () => ({ query: this.query(), debounced: this.debounced() }),
  );

  readonly marble: MarbleController = {
    recorder: this.recorder,
    hint: () =>
      tr(
        'Jede Eingabe startet die Ruhezeit neu – erst wenn es lange genug ruhig bleibt, erscheint der letzte Wert unten.',
        'Every keystroke restarts the quiet time – only once it stays quiet long enough does the latest value appear below.',
      ),
    scenario: signal<ScenarioStep[]>([
      { t: 200, lane: 'query', value: 'a' },
      { t: 350, lane: 'query', value: 'an' },
      { t: 500, lane: 'query', value: 'ang' },
      { t: 1400, lane: 'query', value: 'angu' },
      { t: 1550, lane: 'query', value: 'angul' },
      { t: 1700, lane: 'query', value: 'angula' },
      { t: 1850, lane: 'query', value: 'angular' },
    ]),
    reset: () => {
      this.query.set('');
      this.recorder.restart();
      // the debounced output may still hold an old value – record the real one as starting point
    },
    apply: step => this.type(step.value),
    settleMs: () => this.delay() + 400,
  };

  private lastInputAt = 0;

  constructor() {
    this.recorder.restart();
    effect(() => {
      const v = this.debounced();
      untracked(() => {
        const quiet = Math.round(this.recorder.elapsed() - this.lastInputAt);
        const d = this.delay();
        this.recorder.record('debounced', v, () =>
          tr(
            `Seit der letzten Eingabe ${quiet} ms Ruhe (≥ ${d} ms) → letzter Wert „${v}“ wird übernommen.`,
            `${quiet} ms quiet since the last input (≥ ${d} ms) → latest value "${v}" is emitted.`,
          ),
        );
      });
    });
  }

  type(v: string) {
    this.query.set(v);
    this.lastInputAt = this.recorder.elapsed();
    const d = this.delay();
    this.recorder.record('query', v, () => tr(`Eingabe „${v}“ – Timer startet neu (${d} ms).`, `Input "${v}" – timer restarts (${d} ms).`));
  }
}
