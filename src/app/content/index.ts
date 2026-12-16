import { SignalEntry } from '../core/models';
import { ANGULAR_CORE_ENTRIES } from './angular-core';
import { ANGULAR_FORMS_ENTRIES } from './angular-forms';
import { EN_ANGULAR_CORE } from './en/angular-core';
import { EN_ANGULAR_FORMS } from './en/angular-forms';
import { EN_BROWSER } from './en/generators-browser';
import { EN_MISC } from './en/generators-misc';
import { EN_STATE } from './en/generators-state';
import { EN_TIMING } from './en/generators-timing';
import { EN_TRANSFORM } from './en/generators-transform';
import { BROWSER_ENTRIES } from './generators-browser';
import { MISC_ENTRIES } from './generators-misc';
import { STATE_ENTRIES } from './generators-state';
import { TIMING_ENTRIES } from './generators-timing';
import { TRANSFORM_ENTRIES } from './generators-transform';
import { localize } from './localize';

export * from './facets';

const EN = { ...EN_ANGULAR_CORE, ...EN_ANGULAR_FORMS, ...EN_TIMING, ...EN_TRANSFORM, ...EN_STATE, ...EN_BROWSER, ...EN_MISC };

/** All entries; their text fields follow the current language (see `localize`). */
export const ENTRIES: SignalEntry[] = [
  ...ANGULAR_CORE_ENTRIES,
  ...ANGULAR_FORMS_ENTRIES,
  ...TIMING_ENTRIES,
  ...TRANSFORM_ENTRIES,
  ...STATE_ENTRIES,
  ...BROWSER_ENTRIES,
  ...MISC_ENTRIES,
].map(e => localize(e, EN[e.id]));

export const ENTRY_MAP = new Map(ENTRIES.map(e => [e.id, e]));
