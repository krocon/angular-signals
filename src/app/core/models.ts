/**
 * Content model for the catalog. Everything shown on cards, detail pages and the
 * API reference is derived from these types, so new entries only need data.
 */

/** Where an API comes from. */
export type EntrySource = 'angular' | 'ddtmm';

export type CategoryId =
  | 'core'
  | 'interop'
  | 'forms'
  | 'timing'
  | 'transform'
  | 'state'
  | 'animation'
  | 'browser'
  | 'storage'
  | 'effects';

export type UseCaseId =
  | 'derived-state'
  | 'user-input'
  | 'forms'
  | 'validation'
  | 'rate-limiting'
  | 'scheduling'
  | 'async-data'
  | 'animation'
  | 'dom-observation'
  | 'persistence'
  | 'debugging'
  | 'side-effects'
  | 'undo-redo';

export type ConceptId =
  | 'writable'
  | 'readonly'
  | 'derived'
  | 'effect'
  | 'time'
  | 'async'
  | 'rxjs'
  | 'schema'
  | 'injection-context'
  | 'dom'
  | 'transformed';

export interface Category {
  id: CategoryId;
  label: string;
  description: string;
  /** Short glyph shown in tabs and cards. */
  glyph: string;
}

export interface Facet<T extends string> {
  id: T;
  label: string;
}

export interface ApiParam {
  name: string;
  type: string;
  description: string;
  optional?: boolean;
}

export interface ApiSignature {
  /** Verbatim declaration from the package typings. */
  code: string;
  /** Short German caption explaining this overload. */
  label?: string;
}

export interface CodeSample {
  ts: string;
  html: string;
}

export interface Comparison {
  /** e.g. "Angular-Bordmittel", "RxJS" or "Reactive Forms" */
  kind: 'angular' | 'rxjs' | 'reactive-forms';
  title: string;
  text: string;
  code?: string;
}

export interface LinkRef {
  label: string;
  url: string;
}

export interface Compatibility {
  /** npm package that provides the API. */
  package: string;
  /** Version the content was verified against. */
  verifiedWith: string;
  /** Exact statement taken from typings or package.json. */
  statement: string;
  /** Where the statement comes from. */
  source: string;
}

/** A value flowing into or out of the demonstrated function. */
export interface IoValue {
  name: string;
  type: string;
  description: string;
}

/** Which extra visualisations a demo offers. */
export interface DemoConfig {
  /** Shows the signal flow view (input → transformation → output). */
  flow?: boolean;
  /** Shows the marble timeline. */
  marble?: boolean;
  /** Query parameters the demo restores from the URL. */
  urlParams?: string[];
}

export interface SignalEntry {
  id: string;
  name: string;
  source: EntrySource;
  importPath: string;
  /** Optional symbols shown in the detail page's import block (defaults to `[name]`). */
  importSymbols?: string[];
  category: CategoryId;
  useCases: UseCaseId[];
  concepts: ConceptId[];
  tags: string[];
  /** One sentence for cards. */
  summary: string;
  /** Purpose and typical usage (paragraphs). */
  purpose: string[];
  signatures: ApiSignature[];
  params: ApiParam[];
  returns: { type: string; description: string };
  inputs: IoValue[];
  outputs: IoValue[];
  whenUseful: string[];
  onChange: string;
  pitfalls: string[];
  comparison?: Comparison[];
  notes?: string[];
  related: string[];
  links: LinkRef[];
  compatibility: Compatibility;
  code: CodeSample;
  demo: DemoConfig;
}
