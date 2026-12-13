import { CategoryId, ConceptId, SignalEntry, UseCaseId } from './models';
import { CATEGORIES, CONCEPTS, ENTRIES, ENTRY_MAP, USE_CASES } from '../content';

export interface CatalogFilter {
  query: string;
  category: CategoryId | null;
  useCase: UseCaseId | null;
  concept: ConceptId | null;
}

export const EMPTY_FILTER: CatalogFilter = { query: '', category: null, useCase: null, concept: null };

const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[`*]/g, '');

/** Scores an entry for a query; 0 = no match. Name hits weigh more than description hits. */
export function scoreEntry(entry: SignalEntry, query: string): number {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return 1;
  const name = normalize(entry.name);
  const tags = normalize(entry.tags.join(' '));
  const text = normalize([entry.summary, ...entry.purpose, entry.importPath].join(' '));
  const cat = normalize(categoryLabel(entry.category));
  let score = 0;
  for (const t of terms) {
    let s = 0;
    if (name === t) s = 100;
    else if (name.startsWith(t)) s = 60;
    else if (name.includes(t)) s = 40;
    else if (tags.includes(t)) s = 20;
    else if (cat.includes(t)) s = 12;
    else if (text.includes(t)) s = 8;
    if (!s) return 0;
    score += s;
  }
  return score;
}

export function filterEntries(filter: CatalogFilter, entries = ENTRIES): SignalEntry[] {
  return entries
    .filter(e => !filter.category || e.category === filter.category)
    .filter(e => !filter.useCase || e.useCases.includes(filter.useCase))
    .filter(e => !filter.concept || e.concepts.includes(filter.concept))
    .map(e => ({ e, s: scoreEntry(e, filter.query) }))
    .filter(x => x.s > 0)
    .sort((a, b) => (filter.query ? b.s - a.s : 0))
    .map(x => x.e);
}

export const categoryLabel = (id: CategoryId) => CATEGORIES.find(c => c.id === id)?.label ?? id;
export const categoryOf = (id: CategoryId) => CATEGORIES.find(c => c.id === id)!;
export const useCaseLabel = (id: UseCaseId) => USE_CASES.find(c => c.id === id)?.label ?? id;
export const conceptLabel = (id: ConceptId) => CONCEPTS.find(c => c.id === id)?.label ?? id;
export const entryById = (id: string) => ENTRY_MAP.get(id);
export const sourceLabel = (e: SignalEntry) => (e.source === 'angular' ? 'Angular' : 'Signal Generators');
