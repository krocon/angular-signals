import { ENTRIES, ENTRY_MAP } from '../content';
import { DEMOS } from '../demos/registry';
import { EMPTY_FILTER, filterEntries } from './catalog';
import { highlightHtml, highlightTs } from './highlight';
import { setLang } from './i18n';

describe('catalog content', () => {
  it('has unique ids and only links to existing related entries', () => {
    expect(new Set(ENTRIES.map(e => e.id)).size).toBe(ENTRIES.length);
    for (const e of ENTRIES) {
      for (const r of e.related) expect(ENTRY_MAP.has(r), `${e.id} → ${r}`).toBe(true);
    }
  });

  it('has a live demo for every entry', () => {
    for (const e of ENTRIES) expect(DEMOS[e.id], e.id).toBeDefined();
  });

  it('ranks exact and prefix name matches before description matches', () => {
    const hits = filterEntries({ ...EMPTY_FILTER, query: 'debounce' });
    expect(hits[0].id).toBe('debounce');
    expect(hits[1].id).toBe('debounceSignal');
  });

  it('combines facets', () => {
    const hits = filterEntries({ ...EMPTY_FILTER, category: 'timing', useCase: 'scheduling' });
    expect(hits.map(e => e.id)).toEqual(['timerSignal']);
  });

  it('includes the Signal Forms category with migration and custom controls', () => {
    const formEntries = filterEntries({ ...EMPTY_FILTER, category: 'forms' });
    const ids = formEntries.map(e => e.id);
    expect(ids).toEqual([
      'form',
      'applyEach',
      'applyWhen',
      'validateTree',
      'validateAsync',
      'debounce',
      'submit',
      'transformedValue',
      'compatForm',
    ]);

    const asyncForms = filterEntries({ ...EMPTY_FILTER, category: 'forms', concept: 'async' });
    expect(asyncForms.map(e => e.id)).toEqual(['validateAsync', 'submit']);
  });

  it('translates Signal Forms entries to English', () => {
    setLang('de');
    const deSummary = ENTRY_MAP.get('compatForm')!.summary;
    setLang('en');
    const enSummary = ENTRY_MAP.get('compatForm')!.summary;
    setLang('de');
    expect(enSummary).not.toBe(deSummary);
    expect(enSummary).toContain('migration');
  });
});

describe('highlighter', () => {
  it('escapes HTML', () => {
    expect(highlightTs('a < b')).not.toContain('< b');
    expect(highlightHtml('<script>x</script>')).not.toContain('<script>');
  });
});
