import { SignalEntry } from '../core/models';
import { ANGULAR_CORE_ENTRIES } from './angular-core';
import { BROWSER_ENTRIES } from './generators-browser';
import { MISC_ENTRIES } from './generators-misc';
import { STATE_ENTRIES } from './generators-state';
import { TIMING_ENTRIES } from './generators-timing';
import { TRANSFORM_ENTRIES } from './generators-transform';

export * from './facets';

export const ENTRIES: SignalEntry[] = [
  ...ANGULAR_CORE_ENTRIES,
  ...TIMING_ENTRIES,
  ...TRANSFORM_ENTRIES,
  ...STATE_ENTRIES,
  ...BROWSER_ENTRIES,
  ...MISC_ENTRIES,
];

export const ENTRY_MAP = new Map(ENTRIES.map(e => [e.id, e]));
