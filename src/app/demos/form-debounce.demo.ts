import { ChangeDetectionStrategy, Component, effect, signal, untracked } from '@angular/core';
import { FormField, debounce, form } from '@angular/forms/signals';
import { tr } from '../core/i18n';
import { queryParamSignal } from '../core/url-state';
import { MarbleController, MarbleRecorder, ScenarioStep } from '../shared/marble';
import { MarbleTimeline } from '../shared/marble-timeline';
import { SignalFlow } from '../shared/signal-flow';

@Component({
  selector: 'demo-form-debounce',
  imports: [FormField, SignalFlow, MarbleTimeline],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <form class="demo-controls form-stack" novalidate (submit)="$event.preventDefault()">
        <div class="field">
          <label class="field-label" for="fd-query">{{ tr('Suchfeld (Zeit-Debounce)', 'Search field (time debounce)') }} <code>debounce(p.query, {{ delay() }})</code></label>
          <span id="fd-query-hint" class="field-hint">{{ tr('Tippe schnell und mache eine Pause – oder verlasse das Feld (blur flusht sofort).', 'Type quickly then pause – or blur the field to flush immediately.') }}</span>
          <input id="fd-query" type="text" [formField]="searchForm.query" aria-describedby="fd-query-hint"
                 autocorrect="off" autocapitalize="none" spellcheck="false"
                 [placeholder]="tr('z. B. angular …', 'e.g. angular …')">
        </div>

        <label class="field">
          <span class="field-label">{{ tr('Ruhezeit', 'Quiet time') }} <code>delay</code></span>
          <input type="range" min="100" max="1500" step="100" [value]="delay()" (input)="delay.set(+$any($event.target).value)">
          <span class="field-value">{{ delay() }} ms</span>
        </label>

        <div class="btn-row">
          <button type="button" class="btn btn-ghost btn-sm" (click)="flushNow()">{{ tr('Blur / markAsTouched()', 'Blur / markAsTouched()') }}</button>
          <button type="button" class="btn btn-ghost btn-sm" (click)="setDirectly()">{{ tr('Direkt setzen (ohne Debounce)', 'Set directly (skips debounce)') }}</button>
        </div>

        <hr class="sep">

        <div class="field">
          <label class="field-label" for="fd-note">{{ tr('Notiz (erst bei blur)', 'Note (on blur only)') }} <code>debounce(p.note, 'blur')</code></label>
          <span id="fd-note-hint" class="field-hint">{{ tr('Das Modell aktualisiert erst beim Verlassen des Felds.', 'The model only updates once you leave the field.') }}</span>
          <input id="fd-note" type="text" [formField]="searchForm.note" aria-describedby="fd-note-hint"
                 [placeholder]="tr('Tippen, dann Tab / rausklicken …', 'Type, then Tab / click outside …')">
        </div>
      </form>

      <div class="demo-output">
        <div class="pair">
          <div>
            <span class="stat-label">query().controlValue()</span>
            <output class="stat stat-sm">{{ searchForm.query().controlValue() || '∅' }}</output>
          </div>
          <div>
            <span class="stat-label">model().query</span>
            <output class="stat stat-sm is-accent">{{ model().query || '∅' }}</output>
          </div>
        </div>
        <div class="badge-row">
          <span class="state-pill sm" [attr.data-state]="pendingSync() ? 'pending' : 'valid'">
            {{ pendingSync() ? tr('Puffer wartet …', 'Buffer pending …') : tr('Modell synchron', 'Model synced') }}
          </span>
          <span class="state-pill sm">note (UI): {{ searchForm.note().controlValue() || '∅' }}</span>
          <span class="state-pill sm" data-state="info">note (model): {{ model().note || '∅' }}</span>
        </div>
        <pre class="json-out">{{ modelJson() }}</pre>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
    <app-marble-timeline [ctrl]="marble" />
  `,
})
export class FormDebounceDemo {
  readonly tr = tr;
  readonly delay = queryParamSignal('delay', 500);
  readonly model = signal({ query: '', note: '' });

  readonly searchForm = form(this.model, p => {
    debounce(p.query, (_ctx, abortSignal) => {
      const ms = untracked(() => this.delay());
      if (ms <= 0) return;
      return new Promise<void>(resolve => {
        const onAbort = () => {
          clearTimeout(timer);
          resolve();
        };
        const timer = setTimeout(() => {
          abortSignal.removeEventListener('abort', onAbort);
          resolve();
        }, ms);
        abortSignal.addEventListener('abort', onAbort, { once: true });
      });
    });
    debounce(p.note, 'blur');
  });

  readonly pendingSync = () => this.searchForm.query().controlValue() !== this.model().query;
  readonly modelJson = () => JSON.stringify(this.model(), null, 2);

  readonly flow = [
    { label: 'controlValue()', value: () => this.searchForm.query().controlValue(), kind: 'input' as const },
    { label: 'debounce', caption: 'debounce(p.query, delay)', value: () => (this.pendingSync() ? tr('wartet …', 'waiting …') : tr('synchron', 'synced')), kind: 'transform' as const },
    { label: 'model().query', value: () => this.model().query, kind: 'output' as const },
  ];

  readonly recorder = new MarbleRecorder(
    [
      { id: 'controlValue', label: 'controlValue()', kind: 'input' },
      { id: 'value', label: 'value() / model()', kind: 'output' },
    ],
    () => ({ controlValue: this.searchForm.query().controlValue(), value: this.model().query }),
  );

  readonly marble: MarbleController = {
    recorder: this.recorder,
    hint: () =>
      tr(
        'Oben jeder Tastendruck im UI-Control (`controlValue`), unten die verzögerte Übernahme ins Formularmodell (`value` / `model`).',
        'Top: every keystroke in the UI control (`controlValue`). Bottom: the debounced commit into the form model (`value` / `model`).',
      ),
    scenario: signal<ScenarioStep[]>([
      { t: 200, lane: 'controlValue', value: 's' },
      { t: 350, lane: 'controlValue', value: 'si' },
      { t: 500, lane: 'controlValue', value: 'sig' },
      { t: 1400, lane: 'controlValue', value: 'sign' },
      { t: 1550, lane: 'controlValue', value: 'signa' },
      { t: 1700, lane: 'controlValue', value: 'signal' },
    ]),
    reset: () => {
      this.model.set({ query: '', note: '' });
      this.searchForm().reset();
      this.recorder.restart();
    },
    apply: step => {
      this.searchForm.query().controlValue.set(step.value);
    },
    settleMs: () => this.delay() + 400,
  };

  private lastInputAt = 0;

  constructor() {
    this.recorder.restart();

    effect(() => {
      const cv = this.searchForm.query().controlValue();
      untracked(() => {
        this.lastInputAt = this.recorder.elapsed();
        const d = this.delay();
        this.recorder.record('controlValue', cv, () =>
          tr(
            `UI-Eingabe „${cv}“ – controlValue sofort aktualisiert, Timer startet neu (${d} ms).`,
            `UI input "${cv}" – controlValue updated immediately, timer restarts (${d} ms).`,
          ),
        );
      });
    });

    effect(() => {
      const v = this.searchForm.query().value();
      untracked(() => {
        const quiet = Math.round(this.recorder.elapsed() - this.lastInputAt);
        const d = this.delay();
        this.recorder.record('value', v, () =>
          quiet < d - 30
            ? tr(`Sofort ins Modell übernommen (blur / Direktzugriff): „${v}“.`, `Committed immediately to model (blur / direct write): "${v}".`)
            : tr(`Nach ${quiet} ms Ruhe ins Modell übernommen: „${v}“.`, `Committed to model after ${quiet} ms quiet: "${v}".`),
        );
      });
    });
  }

  flushNow() {
    this.searchForm.query().markAsTouched();
  }

  setDirectly() {
    this.searchForm.query().value.set('direct-write');
  }
}
