import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { historySignal, liftSignal, sequenceSignal, springSignal, tweenSignal } from '@ddtmm/angular-signal-generators';
import * as easings from '@ddtmm/angular-signal-generators/easings';
import { lang, tr } from '../core/i18n';
import { ThemeService } from '../core/theme.service';
import { SignalFlow } from '../shared/signal-flow';

@Component({
  selector: 'demo-history',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <span class="field-label">{{ tr('Farbe wählen', 'Pick a color') }} <code>color.set()</code></span>
        <div class="swatch-row">
          @for (c of palette; track c) {
            <button type="button" class="swatch" [style.background]="c" [attr.aria-label]="tr('Farbe ', 'Color ') + c" (click)="color.set(c)"></button>
          }
        </div>
        <div class="btn-row">
          <button type="button" class="btn" (click)="color.undo()" [disabled]="!color.canUndo()">↶ undo()</button>
          <button type="button" class="btn" (click)="color.redo()" [disabled]="!color.canRedo()">↷ redo()</button>
          <button type="button" class="btn btn-ghost" (click)="color.clearHistory()">clearHistory()</button>
        </div>
      </div>
      <div class="demo-output">
        <div class="color-preview" [style.background]="color()"><code>{{ color() }}</code></div>
        <p class="demo-note">canUndo(): <strong>{{ color.canUndo() }}</strong> · canRedo(): <strong>{{ color.canRedo() }}</strong></p>
        <p class="demo-note">{{ tr('Tipp: zweimal undo, dann eine neue Farbe – der Redo-Verlauf wird verworfen.', 'Tip: undo twice, then pick a new color – the redo history is discarded.') }}</p>
      </div>
    </div>
  `,
})
export class HistorySignalDemo {
  readonly tr = tr;
  readonly palette = ['#0018a8', '#00a3e0', '#4ac9e3', '#e00034', '#f59e0b', '#16a34a'];
  readonly color = historySignal('#0018a8', { limit: 20 });
}

@Component({
  selector: 'demo-sequence',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <div class="btn-row">
          <button type="button" class="btn" (click)="light.next(-1)">◀ next(-1)</button>
          <button type="button" class="btn" (click)="light.next()">next() ▶</button>
          <button type="button" class="btn btn-ghost" (click)="light.next(2)">next(2)</button>
          <button type="button" class="btn btn-ghost" (click)="light.reset()">reset()</button>
        </div>
        <button type="button" class="btn btn-ghost" (click)="light.set('grün')">set('{{ lightName('grün') }}')</button>
      </div>
      <div class="demo-output">
        <div class="traffic" role="img" [attr.aria-label]="tr('Ampel: ', 'Traffic light: ') + lightName(light())">
          <span class="lamp red" [class.on]="light().includes('rot')"></span>
          <span class="lamp yellow" [class.on]="light().includes('gelb')"></span>
          <span class="lamp green" [class.on]="light() === 'grün'"></span>
        </div>
        <output class="stat stat-sm is-accent">{{ lightName(light()) }}</output>
      </div>
    </div>
  `,
})
export class SequenceSignalDemo {
  readonly tr = tr;
  /** The sequence values are data (German ids); only the display name is translated. */
  readonly lightName = (v: string) =>
    tr(v, ({ rot: 'red', 'rot-gelb': 'red-amber', grün: 'green', gelb: 'amber' } as Record<string, string>)[v] ?? v);
  readonly light = sequenceSignal(['rot', 'rot-gelb', 'grün', 'gelb']);
}

@Component({
  selector: 'demo-lift',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <div class="btn-row">
          <button type="button" class="btn" (click)="list.push(next())">push({{ next() }})</button>
          <button type="button" class="btn" (click)="list.pop()">pop()</button>
          <button type="button" class="btn btn-ghost" (click)="list.filter(isEven)">filter({{ tr('gerade', 'even') }})</button>
          <button type="button" class="btn btn-ghost" (click)="list.set([1, 2, 3, 4])">set([1,2,3,4])</button>
        </div>
        <p class="demo-note">
          @if (lang() === 'de') { <code>push</code>/<code>pop</code> sind Mutatoren (Klon + Änderung), <code>filter</code> ist ein Updater (Ergebnis wird der neue Wert). }
          @else { <code>push</code>/<code>pop</code> are mutators (clone + change), <code>filter</code> is an updater (its result becomes the new value). }
        </p>
      </div>
      <div class="demo-output">
        <span class="stat-label">list()</span>
        <div class="token-row">@for (n of list(); track $index) { <code class="token">{{ n }}</code> } @empty { <span class="demo-note">[]</span> }</div>
        <p class="demo-note">{{ tr('Neue Array-Referenzen bisher:', 'New array references so far:') }} <strong>{{ refs() }}</strong></p>
      </div>
    </div>
  `,
})
export class LiftSignalDemo {
  readonly tr = tr;
  readonly lang = lang;
  readonly list = liftSignal([1, 2, 3, 4], ['filter'], ['push', 'pop']);
  readonly isEven = (n: number) => n % 2 === 0;
  readonly next = computed(() => Math.max(0, ...this.list()) + 1);
  private seen = new WeakSet<object>();
  private count = 0;
  readonly refs = computed(() => {
    const arr = this.list();
    if (!this.seen.has(arr)) {
      this.seen.add(arr);
      this.count++;
    }
    return this.count;
  });
}

type EasingName = keyof typeof easings;

@Component({
  selector: 'demo-tween',
  imports: [SignalFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <label class="field">
          <span class="field-label">{{ tr('Zielwert', 'Target value') }} <code>target</code></span>
          <input type="range" min="0" max="100" [value]="target()" (input)="target.set(+$any($event.target).value)">
          <span class="field-value">{{ target() }}</span>
        </label>
        <div class="btn-row">
          <button type="button" class="btn btn-ghost" (click)="target.set(0)">0</button>
          <button type="button" class="btn btn-ghost" (click)="target.set(50)">50</button>
          <button type="button" class="btn btn-ghost" (click)="target.set(100)">100</button>
        </div>
        <label class="field">
          <span class="field-label">{{ tr('Dauer', 'Duration') }} <code>duration</code></span>
          <input type="range" min="0" max="3000" step="100" [value]="duration()" (input)="setDuration(+$any($event.target).value)">
          <span class="field-value">{{ duration() }} ms</span>
        </label>
        <label class="field">
          <span class="field-label">Easing</span>
          <select (change)="setEasing($any($event.target).value)">
            @for (e of easingNames; track e) { <option [value]="e" [selected]="e === easing()">{{ e }}</option> }
          </select>
        </label>
        @if (reduced()) { <p class="demo-note is-warn">{{ tr('„Bewegung reduzieren“ ist aktiv – Dauer ist auf 0 gesetzt.', '“Reduce motion” is on – duration is set to 0.') }}</p> }
      </div>
      <div class="demo-output">
        <span class="stat-label">tweened()</span>
        <output class="stat is-accent">{{ tweened().toFixed(1) }}</output>
        <div class="meter"><span [style.inline-size.%]="tweened()"></span></div>
      </div>
    </div>
    <app-signal-flow [nodes]="flow" />
  `,
})
export class TweenSignalDemo {
  readonly tr = tr;
  private readonly theme = inject(ThemeService);
  readonly reduced = computed(() => this.theme.reducedMotion().matches);
  readonly easingNames = Object.keys(easings) as EasingName[];
  readonly target = signal(20);
  readonly duration = signal(800);
  readonly easing = signal<EasingName>('easeOutBounce');
  readonly tweened = tweenSignal(this.target, { duration: this.reduced() ? 0 : 800, easing: easings.easeOutBounce });
  readonly flow = [
    { label: 'target', value: () => this.target(), kind: 'input' as const },
    { label: 'tweenSignal', caption: `{ duration, easing }`, value: () => `${this.duration()} ms · ${this.easing()}`, kind: 'transform' as const },
    { label: 'tweened', value: () => Math.round(this.tweened() * 10) / 10, kind: 'output' as const },
  ];

  setDuration(ms: number) {
    this.duration.set(ms);
    this.tweened.setOptions({ duration: this.reduced() ? 0 : ms });
  }

  setEasing(name: EasingName) {
    this.easing.set(name);
    this.tweened.setOptions({ easing: easings[name] });
  }
}

@Component({
  selector: 'demo-spring',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="demo-grid">
      <div class="demo-controls">
        <label class="field">
          <span class="field-label">{{ tr('Steifigkeit', 'Stiffness') }} <code>stiffness</code></span>
          <input type="range" min="10" max="400" step="10" [value]="stiffness()" (input)="setOpt('stiffness', +$any($event.target).value)">
          <span class="field-value">{{ stiffness() }}</span>
        </label>
        <label class="field">
          <span class="field-label">{{ tr('Dämpfung', 'Damping') }} <code>damping</code></span>
          <input type="range" min="0.5" max="30" step="0.5" [value]="damping()" (input)="setOpt('damping', +$any($event.target).value)">
          <span class="field-value">{{ damping() }}</span>
        </label>
        <p class="demo-note">
          @if (lang() === 'de') { Klicke in die Bahn: <code>x.set(position)</code>. Standardwerte laut Quellcode: stiffness 100, damping 3. }
          @else { Click into the track: <code>x.set(position)</code>. Defaults per source code: stiffness 100, damping 3. }
        </p>
      </div>
      <div class="demo-output">
        <div class="spring-track" (click)="moveTo($event)" (keydown.arrowRight)="nudge(40)" (keydown.arrowLeft)="nudge(-40)"
             tabindex="0" role="slider" [attr.aria-label]="tr('Zielposition', 'Target position')" [attr.aria-valuenow]="target()" aria-valuemin="0" aria-valuemax="100">
          <span class="spring-target" [style.left.%]="target()"></span>
          <span class="spring-dot" [style.left.%]="x()"></span>
        </div>
        <p class="demo-note">{{ tr('Ziel', 'Target') }} {{ target() }} % · x() = {{ x().toFixed(1) }} %</p>
      </div>
    </div>
  `,
})
export class SpringSignalDemo {
  readonly tr = tr;
  readonly lang = lang;
  readonly stiffness = signal(100);
  readonly damping = signal(3);
  readonly target = signal(20);
  readonly x = springSignal(20, { stiffness: 100, damping: 3 });

  setOpt(key: 'stiffness' | 'damping', v: number) {
    (key === 'stiffness' ? this.stiffness : this.damping).set(v);
    this.x.setOptions({ [key]: v });
  }

  moveTo(e: MouseEvent) {
    const el = e.currentTarget as HTMLElement;
    const pct = Math.round(((e.clientX - el.getBoundingClientRect().left) / el.clientWidth) * 100);
    this.go(pct);
  }

  nudge(delta: number) {
    this.go(this.target() + delta / 4);
  }

  private go(pct: number) {
    const v = Math.min(100, Math.max(0, Math.round(pct)));
    this.target.set(v);
    this.x.set(v);
  }
}
