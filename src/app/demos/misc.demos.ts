import { ChangeDetectionStrategy, Component, Injector, inject, resource, signal } from '@angular/core';
import {
  asyncSignal, gatedEffect, inspect, localStorageSignal, resourceRefToPromise, sessionStorageSignal, signalToIterator, storageSignal,
} from '@ddtmm/angular-signal-generators';

@Component({
  selector: 'demo-local-storage',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <label class="field">
          <span class="field-label">Notiz <code>note.set()</code></span>
          <textarea rows="4" [value]="note()" (input)="note.set($any($event.target).value)"></textarea>
        </label>
        <div class="btn-row">
          <button type="button" class="btn" (click)="reload()">Seite neu laden</button>
          <button type="button" class="btn btn-ghost" (click)="note.set('Hallo Signals!')">Zurücksetzen</button>
        </div>
      </div>
      <div class="demo-output">
        <span class="stat-label">localStorage['demo-note']</span>
        <pre class="json-out">{{ stored() }}</pre>
        <p class="demo-note">Favoriten und „Zuletzt angesehen“ dieser Seite nutzen ebenfalls <code>localStorageSignal</code>.</p>
      </div>
    </div>
  `,
})
export class LocalStorageSignalDemo {
  readonly note = localStorageSignal('Hallo Signals!', 'demo-note');
  stored() {
    this.note();
    return localStorage.getItem('demo-note') ?? '(leer)';
  }
  reload() {
    location.reload();
  }
}

@Component({
  selector: 'demo-session-storage',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <button type="button" class="btn btn-big" (click)="visits.update(v => v + 1)">Zähler erhöhen</button>
        <button type="button" class="btn btn-ghost" (click)="reload()">Seite neu laden</button>
        <p class="demo-note">Neu laden behält den Wert. Ein neuer Tab startet wieder bei 0.</p>
      </div>
      <div class="demo-output">
        <span class="stat-label">visits()</span>
        <output class="stat is-accent">{{ visits() }}</output>
      </div>
    </div>
  `,
})
export class SessionStorageSignalDemo {
  readonly visits = sessionStorageSignal(0, 'demo-visits');
  reload() {
    location.reload();
  }
}

@Component({
  selector: 'demo-storage',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <button type="button" class="btn" (click)="first.update(v => v + 1)">first.update(v =&gt; v + 1)</button>
        <button type="button" class="btn" (click)="createSecond()">Zweites Signal mit gleichem Key erzeugen</button>
      </div>
      <div class="demo-output">
        <div class="pair">
          <div><span class="stat-label">first()</span><output class="stat stat-sm is-accent">{{ first() }}</output></div>
          <div><span class="stat-label">Startwert second</span><output class="stat stat-sm">{{ second() ?? '–' }}</output></div>
        </div>
        <span class="stat-label">Map-Provider-Inhalt</span>
        <pre class="json-out">{{ dump() }}</pre>
      </div>
    </div>
  `,
})
export class StorageSignalDemo {
  private readonly map = new Map<string, number>();
  readonly first = storageSignal(1, 'shared', this.map);
  readonly second = signal<number | null>(null);
  dump() {
    this.first();
    return JSON.stringify(Object.fromEntries(this.map));
  }
  createSecond() {
    this.second.set(storageSignal(1, 'shared', this.map)());
  }
}

const delay = <T>(value: T, ms: number) => new Promise<T>(r => setTimeout(() => r(value), ms));

@Component({
  selector: 'demo-async',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <div class="btn-row">
          <button type="button" class="btn" (click)="load('Langsam (2 s)', 2000)">Langsame Quelle</button>
          <button type="button" class="btn" (click)="load('Schnell (300 ms)', 300)">Schnelle Quelle</button>
        </div>
        <p class="demo-note">Erst „Langsam“, dann sofort „Schnell“: Das späte Ergebnis der alten Quelle wird ignoriert.</p>
      </div>
      <div class="demo-output">
        <span class="stat-label">quote()</span>
        <output class="stat stat-sm is-accent">{{ quote() }}</output>
        <ol class="log">@for (r of log(); track $index) { <li>{{ r }}</li> }</ol>
      </div>
    </div>
  `,
})
export class AsyncSignalDemo {
  readonly quote = asyncSignal(delay('Erster Wert', 300), { defaultValue: '…' });
  readonly log = signal<string[]>([]);
  load(label: string, ms: number) {
    this.log.update(l => [`set(Promise → "${label}")`, ...l].slice(0, 6));
    this.quote.set(delay(label, ms));
  }
}

@Component({
  selector: 'demo-resource-promise',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <button type="button" class="btn" (click)="next()">Nächstes Item laden &amp; abwarten</button>
        <p class="demo-note">Der Klick-Handler wartet mit <code>await resourceRefToPromise(item)</code>, bis die Ressource fertig ist.</p>
      </div>
      <div class="demo-output">
        <span class="stat-label">item.status()</span>
        <output class="stat stat-sm"><span class="state-pill" [attr.data-state]="item.status()">{{ item.status() }}</span></output>
        <ol class="log">@for (r of log(); track $index) { <li>{{ r }}</li> }</ol>
      </div>
    </div>
  `,
})
export class ResourceRefToPromiseDemo {
  private readonly injector = inject(Injector);
  readonly id = signal(1);
  readonly log = signal<string[]>([]);
  readonly item = resource({
    params: () => this.id(),
    loader: ({ params }) => delay(`Item #${params}`, 1200),
  });
  async next() {
    this.id.update(i => i + 1);
    const t0 = performance.now();
    this.log.update(l => [`await gestartet (id ${this.id()})`, ...l].slice(0, 8));
    const value = await resourceRefToPromise(this.item, this.injector);
    this.log.update(l => [`→ aufgelöst nach ${Math.round(performance.now() - t0)} ms: ${value}`, ...l].slice(0, 8));
  }
}

@Component({
  selector: 'demo-iterator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <button type="button" class="btn" (click)="step.update(s => s + 1)">step + 1 ({{ step() }})</button>
        <button type="button" class="btn btn-ghost" (click)="burst()">3× synchron erhöhen</button>
        <button type="button" class="btn btn-ghost" (click)="stop()" [disabled]="stopped()">Schleife beenden (return)</button>
      </div>
      <div class="demo-output">
        <span class="stat-label">for await (const value of signalToIterator(step))</span>
        <ol class="log">@for (r of log(); track $index) { <li>{{ r }}</li> }</ol>
      </div>
    </div>
  `,
})
export class SignalToIteratorDemo {
  readonly step = signal(0);
  readonly log = signal<string[]>([]);
  readonly stopped = signal(false);
  private readonly iterator = signalToIterator(this.step);
  constructor() {
    this.consume();
  }
  private async consume() {
    for await (const value of this.iterator) {
      this.log.update(l => [`Durchlauf mit ${value}`, ...l].slice(0, 8));
    }
    this.log.update(l => ['Schleife beendet.', ...l]);
  }
  burst() {
    this.step.update(s => s + 1);
    this.step.update(s => s + 1);
    this.step.update(s => s + 1);
  }
  stop() {
    this.stopped.set(true);
    this.iterator.return();
  }
}

@Component({
  selector: 'demo-gated',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <button type="button" class="btn" (click)="enabled.set(true)" [disabled]="enabled()">start freigeben</button>
        <button type="button" class="btn" (click)="value.update(v => v + 1)">value + 1 ({{ value() }})</button>
        <pre class="json-out">{{ '{' }} start: () =&gt; enabled(), filter: () =&gt; value() % 2 === 0, times: 3 {{ '}' }}</pre>
      </div>
      <div class="demo-output">
        <span class="stat-label">Effekt-Läufe ({{ log().length }} / 3)</span>
        <ol class="log">@for (r of log(); track $index) { <li>{{ r }}</li> } @empty { <li>Noch kein Lauf – start ist false.</li> }</ol>
        @if (log().length >= 3) { <p class="demo-note is-warn">times erreicht: Der Effekt hat sich beendet.</p> }
      </div>
    </div>
  `,
})
export class GatedEffectDemo {
  readonly value = signal(0);
  readonly enabled = signal(false);
  readonly log = signal<string[]>([]);
  constructor() {
    gatedEffect(
      () => {
        const v = this.value();
        queueMicrotask(() => this.log.update(l => [...l, `Lauf mit value = ${v}`]));
      },
      { start: () => this.enabled(), filter: () => this.value() % 2 === 0, times: 3 },
    );
  }
}

@Component({
  selector: 'demo-inspect',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <div class="btn-row">
          <button type="button" class="btn" (click)="x.update(v => v + 1)">x++</button>
          <button type="button" class="btn" (click)="y.update(v => v + 1)">y++</button>
        </div>
        <p class="demo-note">Subject: <code>{{ '{' }} point: {{ '{' }} x, y {{ '}' }} {{ '}' }}</code> mit zwei Signals. Reporter schreibt hier statt in die Konsole.</p>
      </div>
      <div class="demo-output">
        <span class="stat-label">Reporter-Ausgaben</span>
        <ol class="log">@for (r of reports(); track $index) { <li><code>{{ r }}</code></li> }</ol>
      </div>
    </div>
  `,
})
export class InspectDemo {
  readonly x = signal(1);
  readonly y = signal(2);
  readonly reports = signal<string[]>([]);
  constructor() {
    inspect({ point: { x: this.x, y: this.y } }, {
      reporter: v => queueMicrotask(() => this.reports.update(r => [JSON.stringify(v), ...r].slice(0, 8))),
      runInProdMode: true,
    });
  }
}
