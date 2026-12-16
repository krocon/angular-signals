import { tr } from '../core/i18n';
import { Category, CategoryId, ConceptId, Facet, UseCaseId } from '../core/models';

/** Labels are getters, so every reader follows the current language. */
function cat(id: CategoryId, glyph: string, label: [string, string], description: [string, string]): Category {
  return { id, glyph, get label() { return tr(...label); }, get description() { return tr(...description); } };
}
function facet<T extends string>(id: T, de: string, en: string): Facet<T> {
  return { id, get label() { return tr(de, en); } };
}

export const CATEGORIES: Category[] = [
  cat('core', 'ƒ', ['Grundlagen', 'Fundamentals'], ['Die Signal-Primitive aus @angular/core: Zustand halten, ableiten und darauf reagieren.', 'The signal primitives from @angular/core: hold state, derive from it and react to it.']),
  cat('interop', '⇄', ['RxJS & Async', 'RxJS & Async'], ['Brücken zwischen Signals, Observables, Promises und Ressourcen.', 'Bridges between signals, observables, promises and resources.']),
  cat('forms', '▤', ['Signal Forms', 'Signal Forms'], ['Typsichere Formulare aus @angular/forms/signals: Schemas, Verschachtelung, Async, Custom Controls und Migration.', 'Type-safe forms from @angular/forms/signals: schemas, nesting, async validation, custom controls and migration.']),
  cat('timing', '◷', ['Zeit & Takt', 'Time & Rate'], ['Werte verzögern, drosseln oder in festen Intervallen erzeugen.', 'Delay or throttle values, or produce them at fixed intervals.']),
  cat('transform', '⟿', ['Transformation', 'Transformation'], ['Werte beim Schreiben umwandeln, filtern, akkumulieren oder verschachteln.', 'Transform, filter, accumulate or nest values as they are written.']),
  cat('state', '↺', ['Zustand & Verlauf', 'State & History'], ['Verlauf, Sequenzen und Methoden direkt am Signal.', 'History, sequences and methods directly on the signal.']),
  cat('animation', '∿', ['Animation', 'Animation'], ['Numerische Werte weich zum Ziel bewegen: Tween und Feder.', 'Move numeric values smoothly to a target: tween and spring.']),
  cat('browser', '▣', ['Browser & DOM', 'Browser & DOM'], ['Events, Media Queries, Observer-APIs und Browserzustand als Signal.', 'Events, media queries, observer APIs and browser state as signals.']),
  cat('storage', '⛁', ['Speicherung', 'Storage'], ['Signals, die ihren Wert in localStorage, sessionStorage oder einem eigenen Store halten.', 'Signals that keep their value in localStorage, sessionStorage or a custom store.']),
  cat('effects', '⚑', ['Effekte & Debugging', 'Effects & Debugging'], ['Kontrollierte Effekte, Inspektion und Iteration über Signal-Werte.', 'Controlled effects, inspection and iteration over signal values.']),
];

export const USE_CASES: Facet<UseCaseId>[] = [
  facet('derived-state', 'Abgeleiteter Zustand', 'Derived state'),
  facet('user-input', 'Benutzereingaben', 'User input'),
  facet('forms', 'Formulare', 'Forms'),
  facet('validation', 'Validierung', 'Validation'),
  facet('rate-limiting', 'Rate-Limiting', 'Rate limiting'),
  facet('scheduling', 'Zeitsteuerung', 'Scheduling'),
  facet('async-data', 'Asynchrone Daten', 'Async data'),
  facet('animation', 'Animation', 'Animation'),
  facet('dom-observation', 'DOM beobachten', 'Observing the DOM'),
  facet('persistence', 'Persistenz', 'Persistence'),
  facet('debugging', 'Debugging', 'Debugging'),
  facet('side-effects', 'Seiteneffekte', 'Side effects'),
  facet('undo-redo', 'Undo / Redo', 'Undo / redo'),
];

export const CONCEPTS: Facet<ConceptId>[] = [
  facet('writable', 'Schreibbar', 'Writable'),
  facet('readonly', 'Nur lesend', 'Read-only'),
  facet('derived', 'Abgeleitet', 'Derived'),
  facet('transformed', 'Ein-/Ausgabe getrennt', 'Separate input/output'),
  facet('effect', 'Effekt', 'Effect'),
  facet('time', 'Zeitbasiert', 'Time-based'),
  facet('async', 'Asynchron', 'Asynchronous'),
  facet('rxjs', 'RxJS', 'RxJS'),
  facet('schema', 'Schema & Regeln', 'Schema & rules'),
  facet('dom', 'DOM', 'DOM'),
  facet('injection-context', 'Injection Context', 'Injection context'),
];

export const ANGULAR_VERSION = '22.3.3';
export const GENERATORS_VERSION = '4.2.0';
export const GENERATORS_PEER = "@angular/core >=20.0.2, @angular/common >=20.0.2";

export const GENERATORS_DOCS = 'https://ddtmm.github.io/angular-signal-generators/';
export const GENERATORS_REPO = 'https://github.com/DDtMM/angular-signal-generators';
