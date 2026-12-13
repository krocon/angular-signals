import { WritableSignal, signal } from '@angular/core';

export interface MarbleLane {
  id: string;
  label: string;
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
  /** Explanation shown when this step is selected. */
  note?: string;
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
export class MarbleRecorder {
  readonly events = signal<MarbleEvent[]>([]);
  private t0 = performance.now();

  constructor(
    readonly lanes: MarbleLane[],
    private readonly snapshot: () => Record<string, unknown>,
  ) {}

  /** Starts a fresh recording with the current values as starting point. */
  restart() {
    this.t0 = performance.now();
    const snap = this.snapshot();
    this.events.set(
      this.lanes.filter(l => l.id in snap).map(l => ({ t: 0, lane: l.id, value: snap[l.id], note: `Startwert von ${l.label}`, initial: true })),
    );
  }

  record(lane: string, value: unknown, note?: string) {
    const def = this.lanes.find(l => l.id === lane);
    const list = this.events();
    if (!def?.keepDuplicates) {
      const prev = [...list].reverse().find(e => e.lane === lane);
      if (prev && Object.is(prev.value, value)) return;
    }
    // Keep timestamps strictly increasing so every change is its own, steppable point in time.
    const lastT = list.at(-1)?.t ?? 0;
    const t = Math.max(lastT + 1, Math.round(performance.now() - this.t0));
    this.events.set([...list, { t, lane, value, note }]);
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
  /** Short hint shown above the timeline. */
  hint: string;
}
