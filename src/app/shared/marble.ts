import { WritableSignal, signal } from '@angular/core';
import { LocalText, text, tr } from '../core/i18n';

export interface MarbleLane {
  id: string;
  /** Display name; usually the signal name, a function for translated labels. */
  label: LocalText;
  kind: 'input' | 'output';
  /** Parses a value typed into the scenario editor. Defaults to the raw string. */
  parse?: (raw: string) => unknown;
  /** Record repeated equal values (e.g. actions such as "pause"). */
  keepDuplicates?: boolean;
  /** Allowed values for action lanes, shown as a select in the editor. */
  options?: string[];
}

export interface MarbleEvent {
  /** Milliseconds since the recording started. */
  t: number;
  lane: string;
  value: unknown;
  /** Explanation shown when this step is selected (a function follows language switches). */
  note?: LocalText;
  /** True for the starting values at t = 0. */
  initial?: boolean;
}

export interface ScenarioStep {
  t: number;
  lane: string;
  value: string;
}

/**
 * Records real changes of a demo's signals with timestamps. Inputs are recorded by the
 * demo's event handlers, outputs by an effect on the output signal. The timeline view
 * only reads `events`, so playback always shows what actually happened.
 */
/** Idle time before the first change is shortened to this (ms). */
const LEAD_IN = 400;
/** Idle gaps longer than this are compressed … */
const MAX_GAP = 3000;
/** … to this length and marked on the axis. */
const COMPRESSED_GAP = 900;
/** Older events are dropped beyond this many, so a long live session stays readable. */
const MAX_EVENTS = 80;

export interface MarbleGap {
  /** Position of the marker on the (compressed) timeline. */
  t: number;
  /** Real idle time that was cut out (ms). */
  skipped: number;
}

export class MarbleRecorder {
  readonly events = signal<MarbleEvent[]>([]);
  readonly gaps = signal<MarbleGap[]>([]);
  private t0 = performance.now();

  constructor(
    readonly lanes: MarbleLane[],
    private readonly snapshot: () => Record<string, unknown>,
  ) {}

  /** Starts a fresh recording with the current values as starting point. */
  restart() {
    this.t0 = performance.now();
    this.gaps.set([]);
    const snap = this.snapshot();
    this.events.set(
      this.lanes.filter(l => l.id in snap).map(l => ({ t: 0, lane: l.id, value: snap[l.id], note: () => tr(`Startwert von ${text(l.label)}`, `Initial value of ${text(l.label)}`), initial: true })),
    );
  }

  record(lane: string, value: unknown, note?: LocalText) {
    const def = this.lanes.find(l => l.id === lane);
    const list = this.events();
    if (!def?.keepDuplicates) {
      const prev = [...list].reverse().find(e => e.lane === lane);
      if (prev && Object.is(prev.value, value)) return;
    }
    const lastT = list.at(-1)?.t ?? 0;
    let now = performance.now() - this.t0;
    if (!list.some(e => !e.initial) && now > LEAD_IN) {
      // nobody interacted yet: start the visible history shortly before the first change
      this.t0 += now - LEAD_IN;
      now = LEAD_IN;
    } else if (now - lastT > MAX_GAP) {
      // long pause: cut it out (real timers keep running, only the display is compressed)
      const skipped = now - lastT - COMPRESSED_GAP;
      this.t0 += skipped;
      now -= skipped;
      this.gaps.update(g => [...g, { t: lastT + COMPRESSED_GAP / 2, skipped: Math.round(skipped) }]);
    }
    // Keep timestamps strictly increasing so every change is its own, steppable point in time.
    const t = Math.max(lastT + 1, Math.round(now));
    const next = [...list, { t, lane, value, note }];
    this.events.set(next.length > MAX_EVENTS ? next.slice(next.length - MAX_EVENTS) : next);
    const first = this.events()[0].t;
    if (this.gaps().some(g => g.t < first)) this.gaps.update(gs => gs.filter(g => g.t >= first));
  }

  /** Time since the recording started. */
  elapsed() {
    return performance.now() - this.t0;
  }
}

/** What a demo exposes so the timeline can run editable scenarios against the real signals. */
export interface MarbleController {
  recorder: MarbleRecorder;
  scenario: WritableSignal<ScenarioStep[]>;
  /** Restores the demo's starting state and restarts the recording. */
  reset(): void;
  /** Applies one scenario step to the real input signal (which records it). */
  apply(step: ScenarioStep): void;
  /** How long to keep recording after the last step, e.g. debounce time. */
  settleMs(): number;
  /** Short hint shown above the timeline (a function follows language switches). */
  hint: LocalText;
}
