import { SignalEntry } from '../core/models';
import { GEN_DOCS, generatorsCompat } from './compat';

type GenInput = Omit<SignalEntry, 'source' | 'importPath' | 'compatibility' | 'links'> &
  Partial<Pick<SignalEntry, 'importPath' | 'links'>>;

/** Fills in the fields that are identical for every angular-signal-generators entry. */
export function gen(input: GenInput): SignalEntry {
  return {
    ...input,
    source: 'ddtmm',
    importPath: input.importPath ?? '@ddtmm/angular-signal-generators',
    compatibility: generatorsCompat(),
    links: [
      ...(input.links ?? []),
      GEN_DOCS,
      { label: 'Paket auf npm', url: 'https://www.npmjs.com/package/@ddtmm/angular-signal-generators' },
    ],
  };
}
