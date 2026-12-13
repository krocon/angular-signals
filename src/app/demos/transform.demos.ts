import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { filterSignal, mapSignal, nestSignal, reduceSignal } from '@ddtmm/angular-signal-generators';
import { SignalFlow } from '../shared/signal-flow';
import { ValueHistory } from '../shared/value-history';

@Component({
  selector: 'demo-map',
  imports: [SignalFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <label class="field">
          <span class="field-label">Eingabe in °C <code>fahrenheit.set()</code></span>
          <input type="range" min="-20" max="40" [value]="fahrenheit.input()" (input)="fahrenheit.set(+$any($event.target).value)">
          <span class="field-value">{{ fahrenheit.input() }} °C</span>
        </label>
        <hr class="sep">
        <span class="field-label">Quell-Variante: <code>mapSignal(a, b, (a, b) =&gt; a + b)</code></span>
        <div class="btn-row">
          <button type="button" class="btn btn-ghost" (click)="a.update(v => v + 1)">a++ ({{ a() }})</button>
          <button type="button" class="btn btn-ghost" (click)="b.update(v => v + 10)">b += 10 ({{ b() }})</button>
        </div>
      </div>
      <div class="demo-output">
        <span class="stat-label">fahrenheit() – Ausgabe</span>
        <output class="stat is-accent">{{ fahrenheit() }} °F</output>
        <span class="stat-label">sum()</span>
        <output class="stat stat-sm">{{ sum() }}</output>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class MapSignalDemo {
  readonly fahrenheit = mapSignal<number, number>(20, (c: number) => Math.round((c * 9 / 5 + 32) * 10) / 10);
  readonly a = signal(1);
  readonly b = signal(10);
  readonly sum = mapSignal(this.a, this.b, (a, b) => a + b);
  readonly flow = [
    { label: 'fahrenheit.input', value: () => this.fahrenheit.input(), kind: 'input' as const },
    { label: 'selector', caption: 'c * 9 / 5 + 32', value: () => this.fahrenheit(), kind: 'transform' as const },
    { label: 'fahrenheit()', value: () => this.fahrenheit(), kind: 'output' as const },
  ];
}

@Component({
  selector: 'demo-reduce',
  imports: [SignalFlow, ValueHistory],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <span class="field-label">Betrag verrechnen <code>total.set(amount)</code></span>
        <div class="btn-row">
          @for (n of amounts; track n) {
            <button type="button" class="btn" (click)="add(n)">{{ n > 0 ? '+' : '' }}{{ n }}</button>
          }
        </div>
        <p class="demo-note">Letzte Eingabe: <code>{{ lastInput() ?? '–' }}</code></p>
      </div>
      <div class="demo-output">
        <span class="stat-label">total()</span>
        <output class="stat is-accent">{{ total() }}</output>
        <app-value-history label="total" [value]="total" />
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class ReduceSignalDemo {
  readonly amounts = [1, 5, 10, -3];
  readonly lastInput = signal<number | null>(null);
  readonly total = reduceSignal(0, (sum: number, amount: number) => sum + amount);
  readonly flow = [
    { label: 'set(amount)', value: () => this.lastInput(), kind: 'input' as const },
    { label: 'reducer', caption: '(sum, amount) => sum + amount', value: () => this.total(), kind: 'transform' as const },
    { label: 'total', value: () => this.total(), kind: 'output' as const },
  ];
  add(n: number) {
    this.lastInput.set(n);
    this.total.set(n);
  }
}

@Component({
  selector: 'demo-filter',
  imports: [SignalFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <label class="field">
          <span class="field-label">Beliebige Zahl schreiben</span>
          <input type="number" [value]="raw()" (input)="write(+$any($event.target).value)">
        </label>
        <div class="btn-row">
          <button type="button" class="btn btn-ghost" (click)="write(raw() + 1)">+1</button>
          <button type="button" class="btn btn-ghost" (click)="write(raw() + 2)">+2</button>
        </div>
      </div>
      <div class="demo-output">
        <div class="pair">
          <div><span class="stat-label">geschrieben</span><output class="stat stat-sm">{{ raw() }}</output></div>
          <div><span class="stat-label">even() – nur gerade</span><output class="stat stat-sm is-accent">{{ even() }}</output></div>
        </div>
        <p class="demo-note" [class.is-warn]="raw() !== even()">{{ raw() === even() ? 'Wert übernommen.' : 'Ungerade – verworfen, alter Wert bleibt.' }}</p>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class FilterSignalDemo {
  readonly raw = signal(2);
  readonly even = filterSignal<number>(2, (n: number) => n % 2 === 0);
  readonly flow = [
    { label: 'set(n)', value: () => this.raw(), kind: 'input' as const },
    { label: 'filterFn', caption: 'n % 2 === 0', value: () => (this.raw() % 2 === 0 ? 'bestanden' : 'verworfen'), kind: 'transform' as const },
    { label: 'even', value: () => this.even(), kind: 'output' as const },
  ];
  write(n: number) {
    this.raw.set(n);
    this.even.set(n);
  }
}

@Component({
  selector: 'demo-nest',
  imports: [JsonPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <label class="field">
          <span class="field-label">Inneres Signal <code>name</code></span>
          <input type="text" [value]="name()" (input)="name.set($any($event.target).value)">
        </label>
        <button type="button" class="btn" (click)="age.update(a => a + 1)">Inneres Signal <code>age</code> + 1</button>
      </div>
      <div class="demo-output">
        <span class="stat-label">resolved() – Signals aufgelöst</span>
        <pre class="json-out">{{ resolved() | json }}</pre>
      </div>
    </div>
  `,
})
export class NestSignalDemo {
  readonly name = signal('Ada');
  readonly age = signal(36);
  readonly resolved = nestSignal({ name: this.name, age: this.age, tags: ['admin'] });
}
