import { Category, ConceptId, Facet, UseCaseId } from '../core/models';

export const CATEGORIES: Category[] = [
  { id: 'core', label: 'Grundlagen', glyph: 'ƒ', description: 'Die Signal-Primitive aus @angular/core: Zustand halten, ableiten und darauf reagieren.' },
  { id: 'interop', label: 'RxJS & Async', glyph: '⇄', description: 'Brücken zwischen Signals, Observables, Promises und Ressourcen.' },
  { id: 'timing', label: 'Zeit & Takt', glyph: '◷', description: 'Werte verzögern, drosseln oder in festen Intervallen erzeugen.' },
  { id: 'transform', label: 'Transformation', glyph: '⟿', description: 'Werte beim Schreiben umwandeln, filtern, akkumulieren oder verschachteln.' },
  { id: 'state', label: 'Zustand & Verlauf', glyph: '↺', description: 'Verlauf, Sequenzen und Methoden direkt am Signal.' },
  { id: 'animation', label: 'Animation', glyph: '∿', description: 'Numerische Werte weich zum Ziel bewegen: Tween und Feder.' },
  { id: 'browser', label: 'Browser & DOM', glyph: '▣', description: 'Events, Media Queries, Observer-APIs und Browserzustand als Signal.' },
  { id: 'storage', label: 'Speicherung', glyph: '⛁', description: 'Signals, die ihren Wert in localStorage, sessionStorage oder einem eigenen Store halten.' },
  { id: 'effects', label: 'Effekte & Debugging', glyph: '⚑', description: 'Kontrollierte Effekte, Inspektion und Iteration über Signal-Werte.' },
];

export const USE_CASES: Facet<UseCaseId>[] = [
  { id: 'derived-state', label: 'Abgeleiteter Zustand' },
  { id: 'user-input', label: 'Benutzereingaben' },
  { id: 'rate-limiting', label: 'Rate-Limiting' },
  { id: 'scheduling', label: 'Zeitsteuerung' },
  { id: 'async-data', label: 'Asynchrone Daten' },
  { id: 'animation', label: 'Animation' },
  { id: 'dom-observation', label: 'DOM beobachten' },
  { id: 'persistence', label: 'Persistenz' },
  { id: 'debugging', label: 'Debugging' },
  { id: 'side-effects', label: 'Seiteneffekte' },
  { id: 'undo-redo', label: 'Undo / Redo' },
];

export const CONCEPTS: Facet<ConceptId>[] = [
  { id: 'writable', label: 'Schreibbar' },
  { id: 'readonly', label: 'Nur lesend' },
  { id: 'derived', label: 'Abgeleitet' },
  { id: 'transformed', label: 'Ein-/Ausgabe getrennt' },
  { id: 'effect', label: 'Effekt' },
  { id: 'time', label: 'Zeitbasiert' },
  { id: 'async', label: 'Asynchron' },
  { id: 'rxjs', label: 'RxJS' },
  { id: 'dom', label: 'DOM' },
  { id: 'injection-context', label: 'Injection Context' },
];

export const ANGULAR_VERSION = '22.3.3';
export const GENERATORS_VERSION = '4.2.0';
export const GENERATORS_PEER = "@angular/core >=20.0.2, @angular/common >=20.0.2";

export const GENERATORS_DOCS = 'https://ddtmm.github.io/angular-signal-generators/';
export const GENERATORS_REPO = 'https://github.com/DDtMM/angular-signal-generators';
