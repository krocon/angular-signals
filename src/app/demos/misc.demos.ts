import { ChangeDetectionStrategy, Component, Injector, inject, resource, signal } from '@angular/core';
import {
  asyncSignal, gatedEffect, inspect, localStorageSignal, resourceRefToPromise, sessionStorageSignal, signalToIterator, storageSignal,
} from '@ddtmm/angular-signal-generators';
import { LocalText, lang, text, tr } from '../core/i18n';

@Component({
  selector: 'demo-local-storage',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <label class="field">
          <span class="field-label">{{ tr('Notiz', 'Note') }} <code>note.set()</code></span>
          <textarea rows="4" [value]="note()" (input)="note.set($any($event.target).value)"></textarea>
        </label>
        <div class="btn-row">
          <button type="button" class="btn" (click)="reload()">{{ tr('Seite neu laden', 'Reload page') }}</button>
          <button type="button" class="btn btn-ghost" (click)="note.set(tr('Hallo Signals!', 'Hello Signals!'))">{{ tr('Zurücksetzen', 'Reset') }}</button>
        </div>
      </div>
      <div class="demo-output">
        <span class="stat-label">localStorage['demo-note']</span>
        <pre class="json-out">{{ stored() }}</pre>
        <p class="demo-note">
          @if (lang() === 'de') { Favoriten und „Zuletzt angesehen“ dieser Seite nutzen ebenfalls <code>localStorageSignal</code>. }
          @else { Favorites and “Recently viewed” on this site use <code>localStorageSignal</code> too. }
        </p>
      </div>
    </div>
  `,
})
export class LocalStorageSignalDemo {
  readonly tr = tr;
  readonly lang = lang;
  readonly note = localStorageSignal('Hallo Signals!', 'demo-note');
  stored() {
    this.note();
    return localStorage.getItem('demo-note') ?? tr('(leer)', '(empty)');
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
        <button type="button" class="btn btn-big" (click)="visits.update(v => v + 1)">{{ tr('Zähler erhöhen', 'Increment counter') }}</button>
        <button type="button" class="btn btn-ghost" (click)="reload()">{{ tr('Seite neu laden', 'Reload page') }}</button>
        <p class="demo-note">{{ tr('Neu laden behält den Wert. Ein neuer Tab startet wieder bei 0.', 'Reloading keeps the value. A new tab starts at 0 again.') }}</p>
      </div>
      <div class="demo-output">
        <span class="stat-label">visits()</span>
        <output class="stat is-accent">{{ visits() }}</output>
      </div>
    </div>
  `,
})
export class SessionStorageSignalDemo {
  readonly tr = tr;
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
        <button type="button" class="btn" (click)="createSecond()">{{ tr('Zweites Signal mit gleichem Key erzeugen', 'Create a second signal with the same key') }}</button>
      </div>
      <div class="demo-output">
        <div class="pair">
          <div><span class="stat-label">first()</span><output class="stat stat-sm is-accent">{{ first() }}</output></div>
          <div><span class="stat-label">{{ tr('Startwert', 'Initial value of') }} second</span><output class="stat stat-sm">{{ second() ?? '–' }}</output></div>
        </div>
        <span class="stat-label">{{ tr('Map-Provider-Inhalt', 'Map provider contents') }}</span>
        <pre class="json-out">{{ dump() }}</pre>
      </div>
    </div>
  `,
})
export class StorageSignalDemo {
  readonly tr = tr;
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
          <button type="button" class="btn" (click)="load('slow', 2000)">{{ tr('Langsame Quelle', 'Slow source') }}</button>
          <button type="button" class="btn" (click)="load('fast', 300)">{{ tr('Schnelle Quelle', 'Fast source') }}</button>
        </div>
        <p class="demo-note">{{ tr('Erst „Langsam“, dann sofort „Schnell“: Das späte Ergebnis der alten Quelle wird ignoriert.', 'First “Slow”, then right away “Fast”: the late result of the old source is ignored.') }}</p>
      </div>
      <div class="demo-output">
        <span class="stat-label">quote()</span>
        <output class="stat stat-sm is-accent">{{ name(quote()) }}</output>
        <ol class="log">@for (r of log(); track $index) { <li>{{ text(r) }}</li> }</ol>
      </div>
    </div>
  `,
})
export class AsyncSignalDemo {
  readonly tr = tr;
  readonly text = text;
  /** The promises resolve to ids (data); only the shown text is translated. */
  readonly name = (id: string) =>
    ({ first: () => tr('Erster Wert', 'First value'), slow: () => tr('Langsam (2 s)', 'Slow (2 s)'), fast: () => tr('Schnell (300 ms)', 'Fast (300 ms)') } as Record<string, () => string>)[id]?.() ?? id;
  readonly quote = asyncSignal(delay('first', 300), { defaultValue: '…' });
  readonly log = signal<LocalText[]>([]);
  load(id: string, ms: number) {
    this.log.update(l => [() => `set(Promise → "${this.name(id)}")`, ...l].slice(0, 6));
    this.quote.set(delay(id, ms));
  }
}

@Component({
  selector: 'demo-resource-promise',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <button type="button" class="btn" (click)="next()">{{ tr('Nächstes Item laden &amp; abwarten', 'Load next item &amp; wait') }}</button>
        <p class="demo-note">
          @if (lang() === 'de') { Der Klick-Handler wartet mit <code>await resourceRefToPromise(item)</code>, bis die Ressource fertig ist. }
          @else { The click handler waits with <code>await resourceRefToPromise(item)</code> until the resource is done. }
        </p>
      </div>
      <div class="demo-output">
        <span class="stat-label">item.status()</span>
        <output class="stat stat-sm"><span class="state-pill" [attr.data-state]="item.status()">{{ item.status() }}</span></output>
        <ol class="log">@for (r of log(); track $index) { <li>{{ text(r) }}</li> }</ol>
      </div>
    </div>
  `,
})
export class ResourceRefToPromiseDemo {
  readonly tr = tr;
  readonly lang = lang;
  readonly text = text;
  private readonly injector = inject(Injector);
  readonly id = signal(1);
  readonly log = signal<LocalText[]>([]);
  readonly item = resource({
    params: () => this.id(),
    loader: ({ params }) => delay(`Item #${params}`, 1200),
  });
  async next() {
    this.id.update(i => i + 1);
    const t0 = performance.now();
    const id = this.id();
    this.log.update(l => [() => tr(`await gestartet (id ${id})`, `await started (id ${id})`), ...l].slice(0, 8));
    const value = await resourceRefToPromise(this.item, this.injector);
    const ms = Math.round(performance.now() - t0);
    this.log.update(l => [() => tr(`→ aufgelöst nach ${ms} ms: ${value}`, `→ resolved after ${ms} ms: ${value}`), ...l].slice(0, 8));
  }
}

@Component({
  selector: 'demo-iterator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <button type="button" class="btn" (click)="step.update(s => s + 1)">step + 1 ({{ step() }})</button>
        <button type="button" class="btn btn-ghost" (click)="burst()">{{ tr('3× synchron erhöhen', 'Increment 3× synchronously') }}</button>
        <button type="button" class="btn btn-ghost" (click)="stop()" [disabled]="stopped()">{{ tr('Schleife beenden', 'Stop loop') }} (return)</button>
      </div>
      <div class="demo-output">
        <span class="stat-label">for await (const value of signalToIterator(step))</span>
        <ol class="log">@for (r of log(); track $index) { <li>{{ text(r) }}</li> }</ol>
      </div>
    </div>
  `,
})
export class SignalToIteratorDemo {
  readonly tr = tr;
  readonly text = text;
  readonly step = signal(0);
  readonly log = signal<LocalText[]>([]);
  readonly stopped = signal(false);
  private readonly iterator = signalToIterator(this.step);
  constructor() {
    this.consume();
  }
  private async consume() {
    for await (const value of this.iterator) {
      this.log.update(l => [() => tr(`Durchlauf mit ${value}`, `Iteration with ${value}`), ...l].slice(0, 8));
    }
    this.log.update(l => [() => tr('Schleife beendet.', 'Loop finished.'), ...l]);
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
        <button type="button" class="btn" (click)="enabled.set(true)" [disabled]="enabled()">{{ tr('start freigeben', 'enable start') }}</button>
        <button type="button" class="btn" (click)="value.update(v => v + 1)">value + 1 ({{ value() }})</button>
        <pre class="json-out">{{ '{' }} start: () =&gt; enabled(), filter: () =&gt; value() % 2 === 0, times: 3 {{ '}' }}</pre>
      </div>
      <div class="demo-output">
        <span class="stat-label">{{ tr('Effekt-Läufe', 'Effect runs') }} ({{ log().length }} / 3)</span>
        <ol class="log">@for (r of log(); track $index) { <li>{{ text(r) }}</li> } @empty { <li>{{ tr('Noch kein Lauf – start ist false.', 'No run yet – start is false.') }}</li> }</ol>
        @if (log().length >= 3) { <p class="demo-note is-warn">{{ tr('times erreicht: Der Effekt hat sich beendet.', 'times reached: the effect has finished.') }}</p> }
      </div>
    </div>
  `,
})
export class GatedEffectDemo {
  readonly tr = tr;
  readonly text = text;
  readonly value = signal(0);
  readonly enabled = signal(false);
  readonly log = signal<LocalText[]>([]);
  constructor() {
    gatedEffect(
      () => {
        const v = this.value();
        queueMicrotask(() => this.log.update(l => [...l, () => tr(`Lauf mit value = ${v}`, `Run with value = ${v}`)]));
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
        <p class="demo-note">Subject: <code>{{ '{' }} point: {{ '{' }} x, y {{ '}' }} {{ '}' }}</code> {{ tr('mit zwei Signals. Reporter schreibt hier statt in die Konsole.', 'with two signals. The reporter writes here instead of the console.') }}</p>
      </div>
      <div class="demo-output">
        <span class="stat-label">{{ tr('Reporter-Ausgaben', 'Reporter output') }}</span>
        <ol class="log">@for (r of reports(); track $index) { <li><code>{{ r }}</code></li> }</ol>
      </div>
    </div>
  `,
})
export class InspectDemo {
  readonly tr = tr;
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
