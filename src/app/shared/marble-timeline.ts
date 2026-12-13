import {
  ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal,
} from '@angular/core';
import { formatValue, marbleLabel } from '../core/format';
import { MarbleController, MarbleEvent, ScenarioStep } from './marble';

const SPEEDS = [0.25, 0.5, 1, 2];
/** Width of the moving window in follow mode (ms). */
const WINDOW = 6000;

@Component({
  selector: 'app-marble-timeline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="marble" aria-labelledby="marble-title">
      <header class="marble-head">
        <div>
          <h3 id="marble-title" class="marble-title">Zeitstrahl <span class="marble-badge">Verlauf von Änderungen</span></h3>
          <p class="marble-hint">
            Signals halten immer nur den <strong>aktuellen</strong> Zustand. Der Zeitstrahl ergänzt, welche Änderungen
            in der Demo tatsächlich passiert sind. {{ ctrl().hint }}
          </p>
        </div>
      </header>

      <div class="marble-toolbar" role="toolbar" aria-label="Wiedergabe">
        <button type="button" class="btn btn-sm" (click)="toggle()" [disabled]="running() || !steps().length"
                [attr.aria-pressed]="playing()">
          {{ playing() ? '❚❚ Pause' : '▶ Play' }}
        </button>
        <button type="button" class="btn btn-sm btn-ghost" (click)="stepBack()" [disabled]="running() || (current()?.t ?? -1) <= 0" aria-label="Schritt zurück">◀ Schritt</button>
        <button type="button" class="btn btn-sm btn-ghost" (click)="stepForward()" [disabled]="running() || !steps().length || (currentIndex() >= steps().length - 1 && !showingAll())" aria-label="Schritt vor">Schritt ▶</button>
        <button type="button" class="btn btn-sm btn-ghost" (click)="rewind()" [disabled]="running()">↺ Zurücksetzen</button>
        <label class="marble-speed">
          <span>Tempo</span>
          <select (change)="speed.set(+$any($event.target).value)" [disabled]="running()">
            @for (s of speeds; track s) { <option [value]="s" [selected]="s === speed()">{{ s }}×</option> }
          </select>
        </label>
        <div class="seg" role="group" aria-label="Ansicht des Zeitstrahls">
          <button type="button" [attr.aria-pressed]="zoom() === 'follow'" (click)="zoom.set('follow')" title="Zeigt die letzten Sekunden und läuft mit der aktuellen Zeit mit">Folgen</button>
          <button type="button" [attr.aria-pressed]="zoom() === 'all'" (click)="zoom.set('all')" title="Passt den ganzen Verlauf in die Breite ein">Alles</button>
        </div>
        <span class="marble-spacer"></span>
        <button type="button" class="btn btn-sm btn-ghost" (click)="clearRecording()" [disabled]="running()"
                title="Aufzeichnung leeren und mit den aktuellen Werten neu beginnen">Aufzeichnung leeren</button>
      </div>

      <div class="marble-scroll" [class.is-clipped]="clipped()">
        <div class="marble-canvas"><div class="marble-inner">
          <div class="marble-axis" aria-hidden="true">
            @for (tick of ticks(); track tick) {
              <span class="marble-tick" [style.left.%]="pos(tick)">{{ tickLabel(tick) }}</span>
            }
          </div>
          @for (g of gaps(); track g.t) {
            <span class="marble-gap" [style.left.%]="pos(g.t)" [attr.title]="'Pause von ' + (g.skipped / 1000).toFixed(1) + ' s ausgeblendet'"><span>⋯ {{ (g.skipped / 1000).toFixed(0) }} s</span></span>
          }
          @for (lane of ctrl().recorder.lanes; track lane.id) {
            <div class="marble-lane" [class.is-output]="lane.kind === 'output'" [attr.aria-label]="lane.label">
              <span class="marble-lane-label">{{ lane.kind === 'output' ? 'Ausgabe' : 'Eingabe' }} · {{ lane.label }}</span>
              <div class="marble-track">
                @for (ev of laneEvents(lane.id); track $index) {
                  <span class="marble-dot"
                        [class.is-visible]="ev.t <= time()"
                        [class.is-out]="isOut(ev.t)"
                        [class.is-current]="ev === current()"
                        [class.is-source]="sources().has(ev)"
                        [class.is-initial]="ev.initial"
                        [style.left.%]="pos(ev.t)"
                        [attr.title]="ev.t + ' ms: ' + fmt(ev.value)">{{ label(ev.value) }}</span>
                }
              </div>
            </div>
          }
          <div class="marble-playhead" [style.left.%]="pos(clampedTime())" aria-hidden="true"></div>
        </div></div>
      </div>

      <div class="marble-status" aria-live="polite">
        @if (running()) {
          <strong>Szenario läuft in Echtzeit …</strong> Die Werte entstehen gerade durch die echten Signals.
        } @else if (showingAll() && steps().length > 1) {
          <span><strong>{{ steps().length }} Änderungen aufgezeichnet.</strong> „Schritt ▶“ beginnt beim ersten Zeitpunkt, ▶ Play spielt den Verlauf ab.</span>
        } @else if (current(); as ev) {
          <span class="marble-step">Schritt {{ currentIndex() + 1 }} / {{ steps().length }} · {{ ev.t }} ms</span>
          <span><strong>{{ laneLabel(ev.lane) }}</strong> → <code>{{ fmt(ev.value) }}</code></span>
          @if (ev.note) { <span class="marble-note">{{ ev.note }}</span> }
        } @else {
          <span>Drücke ▶ Play oder „Schritt ▶“, um den aufgezeichneten Verlauf anzusehen. Interaktionen in der Demo werden automatisch aufgezeichnet.</span>
        }
      </div>

      <details class="marble-editor">
        <summary>Szenario bearbeiten &amp; neu berechnen</summary>
        <p class="marble-hint">Ändere Zeitpunkte oder Werte. „Ausführen“ spielt die Eingaben in Echtzeit gegen die echten Signals ab und zeichnet die tatsächliche Ausgabe neu auf.</p>
        <table class="marble-table">
          <thead><tr><th scope="col">Zeit (ms)</th><th scope="col">Spur</th><th scope="col">Wert</th><th scope="col"><span class="sr-only">Aktion</span></th></tr></thead>
          <tbody>
            @for (step of ctrl().scenario(); track $index; let i = $index) {
              <tr>
                <td><input type="number" min="0" step="50" [value]="step.t" (change)="patch(i, { t: +$any($event.target).value })" [attr.aria-label]="'Zeit von Schritt ' + (i + 1)"></td>
                <td>
                  <select (change)="patch(i, { lane: $any($event.target).value })" [attr.aria-label]="'Spur von Schritt ' + (i + 1)">
                    @for (lane of inputLanes(); track lane.id) { <option [value]="lane.id" [selected]="lane.id === step.lane">{{ lane.label }}</option> }
                  </select>
                </td>
                <td>
                  @if (optionsFor(step.lane); as opts) {
                    <select (change)="patch(i, { value: $any($event.target).value })" [attr.aria-label]="'Wert von Schritt ' + (i + 1)">
                      @for (o of opts; track o) { <option [value]="o" [selected]="o === step.value">{{ o }}</option> }
                    </select>
                  } @else {
                    <input [value]="step.value" (change)="patch(i, { value: $any($event.target).value })" [attr.aria-label]="'Wert von Schritt ' + (i + 1)">
                  }
                </td>
                <td><button type="button" class="link-btn" (click)="removeStep(i)" [attr.aria-label]="'Schritt ' + (i + 1) + ' entfernen'">✕</button></td>
              </tr>
            }
          </tbody>
        </table>
        <div class="marble-editor-actions">
          <button type="button" class="btn btn-sm btn-ghost" (click)="addStep()">+ Schritt</button>
          <button type="button" class="btn btn-sm" (click)="runScenario()" [disabled]="running()">Ausführen &amp; aufzeichnen</button>
        </div>
      </details>

      <ol class="sr-only" aria-label="Alle Änderungen als Text">
        @for (ev of steps(); track $index) {
          <li>{{ ev.t }} Millisekunden: {{ laneLabel(ev.lane) }} wird {{ fmt(ev.value) }}.{{ ev.note ? ' ' + ev.note : '' }}</li>
        }
      </ol>
    </section>
  `,
})
export class MarbleTimeline {
  readonly ctrl = input.required<MarbleController>();
  readonly speeds = SPEEDS;
  readonly fmt = (v: unknown) => formatValue(v);
  readonly label = marbleLabel;

  /** Playback position in timeline milliseconds. Infinity = show everything. */
  readonly time = signal(Number.POSITIVE_INFINITY);
  readonly playing = signal(false);
  readonly running = signal(false);
  readonly speed = signal(1);
  /** True while the timeline shows the full live recording rather than a playback position. */
  readonly showingAll = computed(() => this.time() === Number.POSITIVE_INFINITY);

  readonly steps = computed(() => [...this.ctrl().recorder.events()].sort((a, b) => a.t - b.t));
  /** 'follow' shows a moving window around the current time, 'all' fits the whole history. */
  readonly zoom = signal<'follow' | 'all'>('follow');
  readonly first = computed(() => this.steps()[0]?.t ?? 0);
  readonly last = computed(() => this.steps().at(-1)?.t ?? 0);
  /** The moment the view centres on: latest change in live view, otherwise the playhead. */
  readonly head = computed(() => Math.min(Math.max(this.time(), this.first()), this.last()));
  /** Visible time range [start, end] – the timeline always fits the width, it never scrolls. */
  readonly view = computed(() => {
    const first = this.first();
    const span = this.last() - first;
    if (this.zoom() === 'all' || span <= WINDOW * 0.85) {
      return { start: first, end: first + Math.max(1000, span) * 1.08 };
    }
    const start = Math.max(first, this.head() - WINDOW * 0.85);
    return { start, end: start + WINDOW };
  });
  readonly clipped = computed(() => this.view().start > this.first());
  readonly clampedTime = computed(() => Math.min(Math.max(this.time(), this.view().start), this.view().end));
  readonly gaps = computed(() => this.ctrl().recorder.gaps().filter(g => !this.isOut(g.t)));
  readonly inputLanes = computed(() => this.ctrl().recorder.lanes.filter(l => l.kind === 'input'));

  readonly currentIndex = computed(() => {
    const t = this.time();
    let idx = -1;
    this.steps().forEach((e, i) => { if (e.t <= t) idx = i; });
    return idx;
  });
  readonly current = computed(() => (this.currentIndex() >= 0 ? this.steps()[this.currentIndex()] : undefined));

  /** For the current step: the latest event on every lane up to that moment (what the output was built from). */
  readonly sources = computed(() => {
    const cur = this.current();
    const set = new Set<MarbleEvent>();
    if (!cur) return set;
    const upto = this.steps().slice(0, this.currentIndex() + 1);
    for (const lane of this.inputLanes()) {
      const last = [...upto].reverse().find(e => e.lane === lane.id);
      if (last && last !== cur) set.add(last);
    }
    return set;
  });

  readonly ticks = computed(() => {
    const { start, end } = this.view();
    const d = end - start;
    const step = d > 30000 ? 5000 : d > 12000 ? 2000 : d > 4000 ? 1000 : 500;
    const out: number[] = [];
    for (let t = Math.ceil(start / step) * step; t <= end; t += step) out.push(t);
    return out;
  });

  private raf = 0;
  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      cancelAnimationFrame(this.raf);
      this.timers.forEach(clearTimeout);
    });
  }

  laneEvents(id: string) {
    return this.steps().filter(e => e.lane === id);
  }

  laneLabel(id: string) {
    return this.ctrl().recorder.lanes.find(l => l.id === id)?.label ?? id;
  }

  optionsFor(id: string) {
    return this.ctrl().recorder.lanes.find(l => l.id === id)?.options;
  }

  pos(t: number) {
    const { start, end } = this.view();
    return ((t - start) / (end - start)) * 100;
  }

  isOut(t: number) {
    const p = this.pos(t);
    return p < -1 || p > 101;
  }

  tickLabel(t: number) {
    return t < 1000 ? `${t} ms` : `${(t / 1000).toLocaleString('de-DE', { maximumFractionDigits: 1 })} s`;
  }

  toggle() {
    if (this.playing()) return this.pause();
    if (this.currentIndex() >= this.steps().length - 1) this.time.set(this.first() - 1);
    this.playing.set(true);
    let last = performance.now();
    const loop = (now: number) => {
      const next = this.time() + (now - last) * this.speed();
      last = now;
      const end = this.steps().at(-1)?.t ?? 0;
      if (next >= end) {
        this.time.set(end);
        this.playing.set(false);
        return;
      }
      this.time.set(next);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  pause() {
    cancelAnimationFrame(this.raf);
    this.playing.set(false);
  }

  stepForward() {
    this.pause();
    if (this.showingAll()) {
      this.time.set(this.steps()[0]?.t ?? 0);
      return;
    }
    const next = this.steps()[this.currentIndex() + 1];
    if (next) this.time.set(next.t);
  }

  stepBack() {
    this.pause();
    const prev = this.steps()[this.currentIndex() - 1];
    if (prev) this.time.set(prev.t);
  }

  rewind() {
    this.pause();
    this.time.set(this.first() - 1);
  }

  clearRecording() {
    this.pause();
    this.ctrl().recorder.restart();
    this.time.set(Number.POSITIVE_INFINITY);
  }

  patch(i: number, change: Partial<ScenarioStep>) {
    this.ctrl().scenario.update(list => list.map((s, j) => (j === i ? { ...s, ...change } : s)));
  }

  removeStep(i: number) {
    this.ctrl().scenario.update(list => list.filter((_, j) => j !== i));
  }

  addStep() {
    const list = this.ctrl().scenario();
    const lastT = list.at(-1)?.t ?? 0;
    const lane = this.inputLanes()[0];
    this.ctrl().scenario.set([...list, { t: lastT + 300, lane: lane.id, value: lane.options?.[0] ?? '' }]);
  }

  runScenario() {
    const ctrl = this.ctrl();
    this.pause();
    this.timers.forEach(clearTimeout);
    this.running.set(true);
    this.time.set(Number.POSITIVE_INFINITY);
    ctrl.reset();
    const steps = [...ctrl.scenario()].sort((a, b) => a.t - b.t);
    for (const step of steps) {
      this.timers.push(setTimeout(() => ctrl.apply(step), Math.max(0, step.t - ctrl.recorder.elapsed())));
    }
    const end = (steps.at(-1)?.t ?? 0) + ctrl.settleMs();
    this.timers.push(setTimeout(() => {
      this.running.set(false);
      this.time.set(Number.POSITIVE_INFINITY);
    }, end));
  }
}
