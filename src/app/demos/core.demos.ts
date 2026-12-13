import { ChangeDetectionStrategy, Component, ResourceStatus, effect, linkedSignal, resource, signal, untracked } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { EMPTY, interval, switchMap } from 'rxjs';
import { SignalFlow } from '../shared/signal-flow';
import { ValueHistory } from '../shared/value-history';

@Component({
  selector: 'demo-signal',
  imports: [SignalFlow, ValueHistory],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <div class="btn-row">
          <button type="button" class="btn" (click)="count.update(n => n - 1)">−1 <code>update</code></button>
          <button type="button" class="btn" (click)="count.update(n => n + 1)">+1 <code>update</code></button>
        </div>
        <label class="field">
          <span class="field-label">Wert direkt setzen <code>set</code></span>
          <input type="number" [value]="count()" (input)="count.set(+$any($event.target).value)">
        </label>
        <button type="button" class="btn btn-ghost" (click)="count.set(0)">Zurücksetzen <code>set(0)</code></button>
        <button type="button" class="btn btn-ghost" (click)="count.set(count())">Gleichen Wert setzen</button>
        <p class="demo-note">„Gleichen Wert setzen“ löst keine Änderung aus – der Verlauf bleibt unverändert.</p>
      </div>
      <div class="demo-output">
        <span class="stat-label">count()</span>
        <output class="stat is-accent">{{ count() }}</output>
        <app-value-history label="count" [value]="count" />
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class SignalDemo {
  readonly count = signal(0);
  readonly flow = [
    { label: 'set / update', value: () => 'Aktion', kind: 'input' as const },
    { label: 'signal', caption: 'signal(0)', value: () => this.count(), kind: 'transform' as const },
    { label: 'Template {{ count() }}', value: () => this.count(), kind: 'output' as const },
  ];
}

@Component({
  selector: 'demo-effect',
  imports: [SignalFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <label class="field">
          <span class="field-label">Suchbegriff <code>query</code></span>
          <input type="text" [value]="query()" (input)="query.set($any($event.target).value)" placeholder="Tippe etwas …">
        </label>
        <button type="button" class="btn" (click)="burst()">3× synchron setzen</button>
        <p class="demo-note">Drei <code>set</code>-Aufrufe direkt hintereinander führen zu <strong>einem</strong> Effekt-Lauf mit dem letzten Wert.</p>
      </div>
      <div class="demo-output">
        <span class="stat-label">Effekt-Läufe</span>
        <output class="stat is-accent">{{ runs() }}</output>
        <ol class="log" aria-label="Effekt-Protokoll">
          @for (line of log(); track $index) { <li>{{ line }}</li> }
        </ol>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class EffectDemo {
  readonly query = signal('');
  readonly runs = signal(0);
  readonly log = signal<string[]>([]);
  readonly flow = [
    { label: 'query', value: () => this.query(), kind: 'input' as const },
    { label: 'effect', caption: 'effect(() => log(query()))', value: () => `${this.runs()} Läufe`, kind: 'transform' as const },
    { label: 'Protokoll (Seiteneffekt)', value: () => this.log()[0] ?? '–', kind: 'output' as const },
  ];

  constructor() {
    effect(onCleanup => {
      const q = this.query();
      untracked(() => {
        this.runs.update(r => r + 1);
        this.log.update(l => [`Lauf ${this.runs()}: query = "${q}"`, ...l].slice(0, 8));
      });
      onCleanup(() => this.log.update(l => [`  ↳ Cleanup vor dem nächsten Lauf`, ...l].slice(0, 8)));
    });
  }

  burst() {
    this.query.set('x');
    this.query.set('xy');
    this.query.set('xyz');
  }
}

@Component({
  selector: 'demo-linked',
  imports: [SignalFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <span class="field-label">Quelle <code>options</code></span>
        <div class="btn-row">
          <button type="button" class="btn btn-ghost" (click)="options.set(['Standard', 'Express', 'Abholung'])">Alle Optionen</button>
          <button type="button" class="btn btn-ghost" (click)="options.set(['Standard', 'Abholung'])">Ohne Express</button>
          <button type="button" class="btn btn-ghost" (click)="options.set(['Express', 'Drohne'])">Neue Liste</button>
        </div>
        <span class="field-label">Auswahl <code>selected.set()</code></span>
        <div class="chip-row" role="radiogroup" aria-label="Versandart">
          @for (opt of options(); track opt) {
            <button type="button" class="chip" role="radio" [attr.aria-checked]="opt === selected()" [class.is-active]="opt === selected()" (click)="selected.set(opt)">{{ opt }}</button>
          }
        </div>
      </div>
      <div class="demo-output">
        <span class="stat-label">selected()</span>
        <output class="stat is-accent">{{ selected() }}</output>
        <p class="demo-note">Wähle „Abholung“ und klicke dann „Ohne Express“: Die Auswahl bleibt, weil sie noch gültig ist. Bei „Neue Liste“ fällt sie auf die erste Option zurück.</p>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class LinkedSignalDemo {
  readonly options = signal(['Standard', 'Express', 'Abholung']);
  readonly selected = linkedSignal<string[], string>({
    source: this.options,
    computation: (opts, previous) => (previous && opts.includes(previous.value) ? previous.value : opts[0]),
  });
  readonly flow = [
    { label: 'options', value: () => this.options(), kind: 'input' as const },
    { label: 'linkedSignal', caption: 'gültige Auswahl behalten, sonst opts[0]', value: () => this.selected(), kind: 'transform' as const },
    { label: 'selected', value: () => this.selected(), kind: 'output' as const },
  ];
}

@Component({
  selector: 'demo-untracked',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <label class="field">
          <span class="field-label">Name <code>user</code> – verfolgt</span>
          <input type="text" [value]="user()" (input)="user.set($any($event.target).value)">
        </label>
        <span class="field-label">Theme <code>theme</code> – mit untracked gelesen</span>
        <button type="button" class="btn" (click)="theme.set(theme() === 'hell' ? 'dunkel' : 'hell')">Theme wechseln ({{ theme() }})</button>
      </div>
      <div class="demo-output">
        <span class="stat-label">Effekt-Läufe</span>
        <output class="stat is-accent">{{ runs().length }}</output>
        <ol class="log">
          @for (r of runs(); track $index) { <li>{{ r }}</li> }
        </ol>
        <p class="demo-note">Theme wechseln löst keinen Lauf aus. Beim nächsten Namenswechsel wird das aktuelle Theme aber mitgelesen.</p>
      </div>
    </div>
  `,
})
export class UntrackedDemo {
  readonly user = signal('Ada');
  readonly theme = signal('hell');
  readonly runs = signal<string[]>([]);

  constructor() {
    effect(() => {
      const user = this.user();
      const theme = untracked(() => this.theme());
      untracked(() => this.runs.update(r => [`${user} · Theme ${theme}`, ...r].slice(0, 8)));
    });
  }
}

@Component({
  selector: 'demo-to-signal',
  imports: [SignalFlow, ValueHistory],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <button type="button" class="btn" (click)="running.set(!running())">{{ running() ? '❚❚ Observable stoppen' : '▶ Observable starten' }}</button>
        <p class="demo-note"><code>interval(800)</code> läuft nur, solange <code>running</code> true ist (<code>switchMap</code> auf <code>EMPTY</code>). Das Signal behält den letzten Wert.</p>
      </div>
      <div class="demo-output">
        <span class="stat-label">tick()</span>
        <output class="stat is-accent">{{ tick() }}</output>
        <app-value-history label="tick" [value]="tick" />
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class ToSignalDemo {
  readonly running = signal(true);
  readonly tick = toSignal(toObservable(this.running).pipe(switchMap(on => (on ? interval(800) : EMPTY))), { initialValue: -1 });
  readonly flow = [
    { label: 'interval(800)', value: () => (this.running() ? 'emittiert' : 'gestoppt'), kind: 'input' as const },
    { label: 'toSignal', caption: '{ initialValue: -1 }', value: () => this.tick(), kind: 'transform' as const },
    { label: 'tick', value: () => this.tick(), kind: 'output' as const },
  ];
}

@Component({
  selector: 'demo-to-observable',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <label class="field">
          <span class="field-label">Signal <code>text</code></span>
          <input type="text" [value]="text()" (input)="text.set($any($event.target).value)">
        </label>
        <div class="btn-row">
          <button type="button" class="btn" (click)="burst()">3× synchron setzen (x, y, z)</button>
          <button type="button" class="btn btn-ghost" (click)="received.set([])">Leeren</button>
        </div>
      </div>
      <div class="demo-output">
        <span class="stat-label">Beim Abonnenten angekommen</span>
        <div class="token-row">
          @for (v of received(); track $index) { <code class="token">{{ v === '' ? '∅' : v }}</code> }
        </div>
        <p class="demo-note">Nach dem Klick erscheint nur <code>z</code>: Die Übertragung läuft über einen <code>effect</code>, Zwischenwerte gehen verloren.</p>
      </div>
    </div>
  `,
})
export class ToObservableDemo {
  readonly text = signal('a');
  readonly received = signal<string[]>([]);
  constructor() {
    toObservable(this.text).subscribe(v => this.received.update(r => [...r, v].slice(-16)));
  }
  burst() {
    this.text.set('x');
    this.text.set('y');
    this.text.set('z');
  }
}

const USERS = ['Ada Lovelace', 'Grace Hopper', 'Alan Turing', 'Katherine Johnson', 'Linus Torvalds'];

/** Simulated network call so the demo works offline; honours the AbortSignal like fetch does. */
function fakeFetchUser(id: number, abort: AbortSignal, fail: boolean): Promise<{ id: number; name: string }> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (fail) reject(new Error(`Nutzer ${id} konnte nicht geladen werden`));
      else resolve({ id, name: USERS[(id - 1) % USERS.length] });
    }, 900);
    abort.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('abgebrochen', 'AbortError'));
    });
  });
}

@Component({
  selector: 'demo-resource',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <div class="btn-row">
          <button type="button" class="btn" (click)="userId.update(id => Math.max(1, id - 1))">◀ Vorheriger</button>
          <button type="button" class="btn" (click)="userId.update(id => id + 1)">Nächster ▶</button>
        </div>
        <button type="button" class="btn btn-ghost" (click)="user.reload()">reload()</button>
        <label class="check"><input type="checkbox" [checked]="fail()" (change)="fail.set($any($event.target).checked)"> Fehler simulieren</label>
        <p class="demo-note">Klicke schnell mehrfach „Nächster“: Laufende Ladevorgänge werden per <code>abortSignal</code> abgebrochen (Zähler rechts).</p>
      </div>
      <div class="demo-output">
        <span class="stat-label">user.status()</span>
        <output class="stat stat-sm"><span class="state-pill" [attr.data-state]="user.status()">{{ user.status() }}</span></output>
        <span class="stat-label">user.value()</span>
        <output class="stat stat-sm is-accent">
          @if (user.status() === 'error') { ⚠ {{ user.error()?.message }} }
          @else if (user.hasValue()) { #{{ user.value()!.id }} {{ user.value()!.name }} }
          @else { … }
        </output>
        <p class="demo-note">userId = {{ userId() }} · abgebrochene Ladevorgänge: {{ aborted() }}</p>
        <ol class="log">@for (s of statusLog(); track $index) { <li>{{ s }}</li> }</ol>
      </div>
    </div>
  `,
})
export class ResourceDemo {
  protected readonly Math = Math;
  readonly userId = signal(1);
  readonly fail = signal(false);
  readonly aborted = signal(0);
  readonly statusLog = signal<string[]>([]);
  readonly user = resource({
    params: () => ({ id: this.userId(), fail: this.fail() }),
    loader: ({ params, abortSignal }) => {
      let settled = false;
      abortSignal.addEventListener('abort', () => !settled && this.aborted.update(n => n + 1));
      return fakeFetchUser(params.id, abortSignal, params.fail).finally(() => (settled = true));
    },
  });

  constructor() {
    effect(() => {
      const s: ResourceStatus = this.user.status();
      untracked(() => this.statusLog.update(l => [`status → ${s}`, ...l].slice(0, 6)));
    });
  }
}
