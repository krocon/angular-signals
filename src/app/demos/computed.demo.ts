import { ChangeDetectionStrategy, Component, computed, effect, signal, untracked } from '@angular/core';
import { tr } from '../core/i18n';
import { MarbleController, MarbleRecorder, ScenarioStep } from '../shared/marble';
import { MarbleTimeline } from '../shared/marble-timeline';
import { SignalFlow } from '../shared/signal-flow';

const num = (s: string) => Number(s) || 0;

@Component({
  selector: 'demo-computed',
  imports: [SignalFlow, MarbleTimeline],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <label class="field">
          <span class="field-label">{{ tr('Preis', 'Price') }} <code>price</code></span>
          <input type="range" min="0" max="10" [value]="price()" (input)="setPrice(+$any($event.target).value)">
          <span class="field-value">{{ price() }} €</span>
        </label>
        <label class="field">
          <span class="field-label">{{ tr('Menge', 'Quantity') }} <code>quantity</code></span>
          <input type="range" min="0" max="10" [value]="quantity()" (input)="setQuantity(+$any($event.target).value)">
          <span class="field-value">{{ quantity() }}</span>
        </label>
      </div>
      <div class="demo-output">
        <span class="stat-label">total = computed(() =&gt; price() × quantity())</span>
        <output class="stat">{{ total() }} €</output>
        <p class="demo-note">{{ tr('Berechnungen von', 'Computations of') }} <code>total</code>: <strong>{{ computeCount() }}</strong> – {{ tr('nur wenn eine Eingabe sich geändert hat und der Wert gelesen wird.', 'only when an input has changed and the value is read.') }}</p>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
    <app-marble-timeline [ctrl]="marble" />
  `,
})
export class ComputedDemo {
  readonly tr = tr;
  readonly price = signal(4);
  readonly quantity = signal(2);
  private runs = 0;
  readonly computeCount = signal(0);
  readonly total = computed(() => {
    this.runs++;
    return this.price() * this.quantity();
  });

  readonly flow = [
    { label: 'price', value: () => this.price(), kind: 'input' as const },
    { label: 'quantity', value: () => this.quantity(), kind: 'input' as const },
    { label: 'computed', caption: 'price() * quantity()', value: () => this.total(), kind: 'transform' as const },
    { label: 'total', value: () => this.total(), kind: 'output' as const },
  ];

  readonly recorder = new MarbleRecorder(
    [
      { id: 'price', label: 'price', kind: 'input', parse: num },
      { id: 'quantity', label: 'quantity', kind: 'input', parse: num },
      { id: 'total', label: 'total', kind: 'output' },
    ],
    () => ({ price: this.price(), quantity: this.quantity(), total: this.total() }),
  );

  readonly marble: MarbleController = {
    recorder: this.recorder,
    hint: () =>
      tr(
        'Jede Änderung von price oder quantity erzeugt einen neuen total-Wert aus den jeweils aktuellsten Eingaben.',
        'Every change to price or quantity produces a new total from the latest inputs.',
      ),
    scenario: signal<ScenarioStep[]>([
      { t: 300, lane: 'price', value: '5' },
      { t: 800, lane: 'quantity', value: '3' },
      { t: 1300, lane: 'price', value: '2' },
      { t: 1900, lane: 'quantity', value: '6' },
      { t: 2400, lane: 'price', value: '7' },
    ]),
    reset: () => {
      this.price.set(4);
      this.quantity.set(2);
      this.recorder.restart();
    },
    apply: step => (step.lane === 'price' ? this.setPrice(num(step.value)) : this.setQuantity(num(step.value))),
    settleMs: () => 400,
  };

  constructor() {
    this.recorder.restart();
    effect(() => {
      const total = this.total();
      const p = this.price();
      const q = this.quantity();
      untracked(() => {
        this.computeCount.set(this.runs);
        this.recorder.record('total', total, `total = price × quantity = ${p} × ${q} = ${total}`);
      });
    });
  }

  setPrice(v: number) {
    this.price.set(v);
    this.recorder.record('price', v, () => tr(`price ändert sich auf ${v}`, `price changes to ${v}`));
  }

  setQuantity(v: number) {
    this.quantity.set(v);
    this.recorder.record('quantity', v, () => tr(`quantity ändert sich auf ${v}`, `quantity changes to ${v}`));
  }
}
