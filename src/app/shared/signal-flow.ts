import { ChangeDetectionStrategy, Component, computed, effect, input, signal, untracked } from '@angular/core';
import { formatValue } from '../core/format';

export interface FlowNode {
  label: string;
  /** Reactive read of the current value; read inside the view, so the view stays live. */
  value: () => unknown;
  kind: 'input' | 'transform' | 'output';
  /** Optional caption, e.g. the function name for the transform node. */
  caption?: string;
}

/**
 * Visualises input → transformation → output with the *real* current values of the demo.
 * A node is highlighted for a moment whenever its value actually changes.
 */
@Component({
  selector: 'app-signal-flow',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="flow" [attr.aria-label]="'Signal-Fluss: ' + summary()">
      <figcaption class="flow-title">Signal-Fluss <span class="flow-sub">live aus der Demo</span></figcaption>
      <div class="flow-row">
        <div class="flow-col">
          @for (n of inputs(); track n.label) {
            <div class="flow-node is-input" [class.is-hot]="hot().has(n.label)">
              <span class="flow-kind">Eingabe</span>
              <span class="flow-label">{{ n.label }}</span>
              <output class="flow-value">{{ fmt(n.value()) }}</output>
            </div>
          }
        </div>
        <div class="flow-arrow" aria-hidden="true"><span></span></div>
        <div class="flow-col">
          @for (n of transforms(); track n.label) {
            <div class="flow-node is-transform" [class.is-hot]="hot().has(n.label)">
              <span class="flow-kind">Transformation</span>
              <span class="flow-label">{{ n.label }}</span>
              @if (n.caption) { <code class="flow-caption">{{ n.caption }}</code> }
              <output class="flow-value">{{ fmt(n.value()) }}</output>
            </div>
          }
        </div>
        <div class="flow-arrow" aria-hidden="true"><span></span></div>
        <div class="flow-col">
          @for (n of outputs(); track n.label) {
            <div class="flow-node is-output" [class.is-hot]="hot().has(n.label)">
              <span class="flow-kind">Ausgabe</span>
              <span class="flow-label">{{ n.label }}</span>
              <output class="flow-value">{{ fmt(n.value()) }}</output>
            </div>
          }
        </div>
      </div>
    </figure>
  `,
})
export class SignalFlow {
  readonly nodes = input.required<FlowNode[]>();
  readonly inputs = computed(() => this.nodes().filter(n => n.kind === 'input'));
  readonly transforms = computed(() => this.nodes().filter(n => n.kind === 'transform'));
  readonly outputs = computed(() => this.nodes().filter(n => n.kind === 'output'));
  readonly hot = signal(new Set<string>());
  readonly fmt = formatValue;

  readonly summary = computed(() =>
    this.nodes()
      .map(n => `${n.label} = ${formatValue(n.value())}`)
      .join(', '),
  );

  constructor() {
    const last = new Map<string, unknown>();
    effect(() => {
      for (const n of this.nodes()) {
        const v = n.value();
        if (last.has(n.label) && !Object.is(last.get(n.label), v)) this.flash(n.label);
        last.set(n.label, v);
      }
    });
  }

  private flash(label: string) {
    untracked(() => this.hot.update(s => new Set(s).add(label)));
    setTimeout(() => this.hot.update(s => { const c = new Set(s); c.delete(label); return c; }), 650);
  }
}
