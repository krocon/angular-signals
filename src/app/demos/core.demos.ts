import { ChangeDetectionStrategy, Component, ResourceStatus, effect, linkedSignal, resource, signal, untracked } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { EMPTY, interval, switchMap } from 'rxjs';
import { LocalText, lang, text, tr } from '../core/i18n';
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
          <span class="field-label">{{ tr('Wert direkt setzen', 'Set value directly') }} <code>set</code></span>
          <input type="number" [value]="count()" (input)="count.set(+$any($event.target).value)">
        </label>
        <button type="button" class="btn btn-ghost" (click)="count.set(0)">{{ tr('Zurücksetzen', 'Reset') }} <code>set(0)</code></button>
        <button type="button" class="btn btn-ghost" (click)="count.set(count())">{{ tr('Gleichen Wert setzen', 'Set same value') }}</button>
        <p class="demo-note">{{ tr('„Gleichen Wert setzen“ löst keine Änderung aus – der Verlauf bleibt unverändert.', '“Set same value” triggers no change – the history stays the same.') }}</p>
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
  readonly tr = tr;
  readonly count = signal(0);
  readonly flow = [
    { label: 'set / update', value: () => tr('Aktion', 'action'), kind: 'input' as const },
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
          <span class="field-label">{{ tr('Suchbegriff', 'Search term') }} <code>query</code></span>
          <input type="text" [value]="query()" (input)="query.set($any($event.target).value)" [placeholder]="tr('Tippe etwas …', 'Type something …')">
        </label>
        <button type="button" class="btn" (click)="burst()">{{ tr('3× synchron setzen', 'Set 3× synchronously') }}</button>
        <p class="demo-note">
          @if (lang() === 'de') { Drei <code>set</code>-Aufrufe direkt hintereinander führen zu <strong>einem</strong> Effekt-Lauf mit dem letzten Wert. }
          @else { Three <code>set</code> calls in a row lead to <strong>one</strong> effect run with the last value. }
        </p>
      </div>
      <div class="demo-output">
        <span class="stat-label">{{ tr('Effekt-Läufe', 'Effect runs') }}</span>
        <output class="stat is-accent">{{ runs() }}</output>
        <ol class="log" [attr.aria-label]="tr('Effekt-Protokoll', 'Effect log')">
          @for (line of log(); track $index) { <li>{{ text(line) }}</li> }
        </ol>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class EffectDemo {
  readonly tr = tr;
  readonly lang = lang;
  readonly text = text;
  readonly query = signal('');
  readonly runs = signal(0);
  readonly log = signal<LocalText[]>([]);
  readonly flow = [
    { label: 'query', value: () => this.query(), kind: 'input' as const },
    { label: 'effect', caption: 'effect(() => log(query()))', value: () => tr(`${this.runs()} Läufe`, `${this.runs()} runs`), kind: 'transform' as const },
    { get label() { return tr('Protokoll (Seiteneffekt)', 'Log (side effect)'); }, value: () => text(this.log()[0]) || '–', kind: 'output' as const },
  ];

  constructor() {
    effect(onCleanup => {
      const q = this.query();
      untracked(() => {
        this.runs.update(r => r + 1);
        const run = this.runs();
        this.log.update(l => [() => tr(`Lauf ${run}: query = "${q}"`, `Run ${run}: query = "${q}"`), ...l].slice(0, 8));
      });
      onCleanup(() => this.log.update(l => [() => tr(`  ↳ Cleanup vor dem nächsten Lauf`, `  ↳ Cleanup before the next run`), ...l].slice(0, 8)));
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
        <span class="field-label">{{ tr('Quelle', 'Source') }} <code>options</code></span>
        <div class="btn-row">
          <button type="button" class="btn btn-ghost" (click)="options.set(['standard', 'express', 'pickup'])">{{ tr('Alle Optionen', 'All options') }}</button>
          <button type="button" class="btn btn-ghost" (click)="options.set(['standard', 'pickup'])">{{ tr('Ohne Express', 'Without express') }}</button>
          <button type="button" class="btn btn-ghost" (click)="options.set(['express', 'drone'])">{{ tr('Neue Liste', 'New list') }}</button>
        </div>
        <span class="field-label">{{ tr('Auswahl', 'Selection') }} <code>selected.set()</code></span>
        <div class="chip-row" role="radiogroup" [attr.aria-label]="tr('Versandart', 'Shipping method')">
          @for (opt of options(); track opt) {
            <button type="button" class="chip" role="radio" [attr.aria-checked]="opt === selected()" [class.is-active]="opt === selected()" (click)="selected.set(opt)">{{ name(opt) }}</button>
          }
        </div>
      </div>
      <div class="demo-output">
        <span class="stat-label">selected()</span>
        <output class="stat is-accent">{{ name(selected()) }}</output>
        <p class="demo-note">{{ tr('Wähle „Abholung“ und klicke dann „Ohne Express“: Die Auswahl bleibt, weil sie noch gültig ist. Bei „Neue Liste“ fällt sie auf die erste Option zurück.', 'Pick “Pickup”, then click “Without express”: the selection stays because it is still valid. With “New list” it falls back to the first option.') }}</p>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class LinkedSignalDemo {
  readonly tr = tr;
  /** Option ids are data; only their display names are translated. */
  readonly name = (id: string) => {
    const names: Record<string, () => string> = {
      standard: () => 'Standard',
      express: () => 'Express',
      pickup: () => tr('Abholung', 'Pickup'),
      drone: () => tr('Drohne', 'Drone'),
    };
    return names[id]?.() ?? id;
  };
  readonly options = signal(['standard', 'express', 'pickup']);
  readonly selected = linkedSignal<string[], string>({
    source: this.options,
    computation: (opts, previous) => (previous && opts.includes(previous.value) ? previous.value : opts[0]),
  });
  readonly flow = [
    { label: 'options', value: () => this.options().map(this.name), kind: 'input' as const },
    { label: 'linkedSignal', caption: () => tr('gültige Auswahl behalten, sonst opts[0]', 'keep a valid selection, else opts[0]'), value: () => this.name(this.selected()), kind: 'transform' as const },
    { label: 'selected', value: () => this.name(this.selected()), kind: 'output' as const },
  ];
}

@Component({
  selector: 'demo-untracked',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <label class="field">
          <span class="field-label">Name <code>user</code> – {{ tr('verfolgt', 'tracked') }}</span>
          <input type="text" [value]="user()" (input)="user.set($any($event.target).value)">
        </label>
        <span class="field-label">Theme <code>theme</code> – {{ tr('mit untracked gelesen', 'read with untracked') }}</span>
        <button type="button" class="btn" (click)="theme.set(theme() === 'light' ? 'dark' : 'light')">{{ tr('Theme wechseln', 'Toggle theme') }} ({{ themeName(theme()) }})</button>
      </div>
      <div class="demo-output">
        <span class="stat-label">{{ tr('Effekt-Läufe', 'Effect runs') }}</span>
        <output class="stat is-accent">{{ runs().length }}</output>
        <ol class="log">
          @for (r of runs(); track $index) { <li>{{ text(r) }}</li> }
        </ol>
        <p class="demo-note">{{ tr('Theme wechseln löst keinen Lauf aus. Beim nächsten Namenswechsel wird das aktuelle Theme aber mitgelesen.', 'Toggling the theme triggers no run. The next name change still reads the current theme.') }}</p>
      </div>
    </div>
  `,
})
export class UntrackedDemo {
  readonly tr = tr;
  readonly text = text;
  readonly themeName = (t: string) => (t === 'light' ? tr('hell', 'light') : tr('dunkel', 'dark'));
  readonly user = signal('Ada');
  readonly theme = signal('light');
  readonly runs = signal<LocalText[]>([]);

  constructor() {
    effect(() => {
      const user = this.user();
      const theme = untracked(() => this.theme());
      untracked(() => this.runs.update(r => [() => `${user} · Theme ${this.themeName(theme)}`, ...r].slice(0, 8)));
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
        <button type="button" class="btn" (click)="running.set(!running())">{{ running() ? tr('❚❚ Observable stoppen', '❚❚ Stop observable') : tr('▶ Observable starten', '▶ Start observable') }}</button>
        <p class="demo-note">
          @if (lang() === 'de') { <code>interval(800)</code> läuft nur, solange <code>running</code> true ist (<code>switchMap</code> auf <code>EMPTY</code>). Das Signal behält den letzten Wert. }
          @else { <code>interval(800)</code> only runs while <code>running</code> is true (<code>switchMap</code> to <code>EMPTY</code>). The signal keeps the last value. }
        </p>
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
  readonly tr = tr;
  readonly lang = lang;
  readonly running = signal(true);
  readonly tick = toSignal(toObservable(this.running).pipe(switchMap(on => (on ? interval(800) : EMPTY))), { initialValue: -1 });
  readonly flow = [
    { label: 'interval(800)', value: () => (this.running() ? tr('emittiert', 'emitting') : tr('gestoppt', 'stopped')), kind: 'input' as const },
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
          <button type="button" class="btn" (click)="burst()">{{ tr('3× synchron setzen', 'Set 3× synchronously') }} (x, y, z)</button>
          <button type="button" class="btn btn-ghost" (click)="received.set([])">{{ tr('Leeren', 'Clear') }}</button>
        </div>
      </div>
      <div class="demo-output">
        <span class="stat-label">{{ tr('Beim Abonnenten angekommen', 'Received by subscriber') }}</span>
        <div class="token-row">
          @for (v of received(); track $index) { <code class="token">{{ v === '' ? '∅' : v }}</code> }
        </div>
        <p class="demo-note">
          @if (lang() === 'de') { Nach dem Klick erscheint nur <code>z</code>: Die Übertragung läuft über einen <code>effect</code>, Zwischenwerte gehen verloren. }
          @else { After the click only <code>z</code> arrives: the transfer runs through an <code>effect</code>, intermediate values are lost. }
        </p>
      </div>
    </div>
  `,
})
export class ToObservableDemo {
  readonly tr = tr;
  readonly lang = lang;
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
      if (fail) reject(new Error(tr(`Nutzer ${id} konnte nicht geladen werden`, `Failed to load user ${id}`)));
      else resolve({ id, name: USERS[(id - 1) % USERS.length] });
    }, 900);
    abort.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(new DOMException('aborted', 'AbortError'));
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
          <button type="button" class="btn" (click)="userId.update(id => Math.max(1, id - 1))">◀ {{ tr('Vorheriger', 'Previous') }}</button>
          <button type="button" class="btn" (click)="userId.update(id => id + 1)">{{ tr('Nächster', 'Next') }} ▶</button>
        </div>
        <button type="button" class="btn btn-ghost" (click)="user.reload()">reload()</button>
        <label class="check"><input type="checkbox" [checked]="fail()" (change)="fail.set($any($event.target).checked)"> {{ tr('Fehler simulieren', 'Simulate error') }}</label>
        <p class="demo-note">
          @if (lang() === 'de') { Klicke schnell mehrfach „Nächster“: Laufende Ladevorgänge werden per <code>abortSignal</code> abgebrochen (Zähler rechts). }
          @else { Click “Next” several times quickly: pending loads are cancelled via <code>abortSignal</code> (counter on the right). }
        </p>
      </div>
      <div class="demo-output">
        <span class="stat-label">user.status()</span>
        <output class="stat stat-sm"><span class="state-pill" [attr.data-state]="user.status()">{{ user.status() }}</span></output>
        <span class="stat-label">user.value()</span>
        <output class="stat stat-sm is-accent">
          @if (user.status() === 'error') { ⚠ {{ tr('Nutzer ' + userId() + ' konnte nicht geladen werden', 'Failed to load user ' + userId()) }} }
          @else if (user.hasValue()) { #{{ user.value()!.id }} {{ user.value()!.name }} }
          @else { … }
        </output>
        <p class="demo-note">userId = {{ userId() }} · {{ tr('abgebrochene Ladevorgänge', 'cancelled loads') }}: {{ aborted() }}</p>
        <ol class="log">@for (s of statusLog(); track $index) { <li>{{ s }}</li> }</ol>
      </div>
    </div>
  `,
})
export class ResourceDemo {
  readonly tr = tr;
  readonly lang = lang;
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
