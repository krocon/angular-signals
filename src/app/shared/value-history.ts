import { ChangeDetectionStrategy, Component, effect, input, signal, untracked } from '@angular/core';
import { formatValue } from '../core/format';

interface HistoryItem { t: number; value: string; }

/** Shows the current value of a signal and the last few changes with relative time. */
@Component({
  selector: 'app-value-history',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="history" [attr.aria-label]="'Änderungsverlauf von ' + label()">
      <header class="history-head">
        <span class="history-title">Verlauf · <code>{{ label() }}</code></span>
        <button type="button" class="link-btn" (click)="clear()">leeren</button>
      </header>
      <ol class="history-list" reversed>
        @for (item of items(); track $index) {
          <li [class.is-latest]="$first"><span class="history-time">+{{ item.t }} ms</span><code>{{ item.value }}</code></li>
        } @empty {
          <li class="history-empty">Noch keine Änderung.</li>
        }
      </ol>
    </section>
  `,
})
export class ValueHistory {
  readonly label = input.required<string>();
  readonly value = input.required<() => unknown>();
  readonly max = input(6);
  readonly items = signal<HistoryItem[]>([]);
  private t0 = performance.now();

  constructor() {
    effect(() => {
      const v = formatValue(this.value()());
      untracked(() => {
        const t = Math.round(performance.now() - this.t0);
        this.items.update(list => [{ t, value: v }, ...list].slice(0, this.max()));
      });
    });
  }

  clear() {
    this.t0 = performance.now();
    this.items.set([]);
  }
}
