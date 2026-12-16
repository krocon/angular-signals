import { lang } from '../core/i18n';
import { ApiParam, IoValue, SignalEntry } from '../core/models';
import { EntryEn } from './en/types';

/** German names/types of inputs and outputs that are prose rather than code. */
const TERM_EN: Record<string, string> = {
  'Log-Einträge': 'Log entries',
  'Effekt-Läufe': 'Effect runs',
  'Emissionen': 'Emissions',
  'Store-Inhalt': 'Store contents',
  'Promise-Ergebnis': 'Promise result',
  'Schleifendurchläufe': 'Loop iterations',
  'Reporter-Ausgaben': 'Reporter output',
  'Element-Größe': 'Element size',
  'Scrollposition': 'Scroll position',
  'DOM-Änderung': 'DOM change',
  'Netzwerkstatus': 'Network status',
  'Tab-Wechsel': 'Tab switch',
  'Seiteneffekt': 'side effect',
  'Methode': 'method',
  'Aktion': 'action',
  'raw (Texteingabe)': 'raw (text input)',
  'name (Signal-Feld)': 'name (signal field)',
};
const term = (s: string) => TERM_EN[s] ?? s;

const LINK_EN: Record<string, string> = {
  'Paket auf npm': 'Package on npm',
  'angular-signal-generators Doku': 'angular-signal-generators docs',
};

/**
 * Returns an entry whose human-readable fields are getters reading the current language.
 * Templates, computeds and pipes that read them re-render on a language switch.
 */
export function localize(base: SignalEntry, en: EntryEn | undefined): SignalEntry {
  if (!en) return base;
  const isEn = () => lang() === 'en';
  const pick = <T>(de: T, enVal: T | undefined): T => (isEn() && enVal !== undefined ? enVal : de);

  const params: ApiParam[] = base.params.map(p => ({ ...p, get description() { return pick(p.description, en.params[p.name]); } }));
  const io = (list: IoValue[], map: Record<string, string>): IoValue[] =>
    list.map(v => ({
      get name() { return isEn() ? term(v.name) : v.name; },
      get type() { return isEn() ? term(v.type) : v.type; },
      get description() { return pick(v.description, map[v.name]); },
    }));
  const inputs = io(base.inputs, en.inputs);
  const outputs = io(base.outputs, en.outputs);
  const signatures = base.signatures.map((s, i) => ({ ...s, get label() { return pick(s.label, en.signatureLabels?.[i]); } }));
  const comparison = base.comparison?.map((c, i) => ({
    ...c,
    get title() { return pick(c.title, en.comparison?.[i]?.title); },
    get text() { return pick(c.text, en.comparison?.[i]?.text); },
    get code() { return pick(c.code, en.comparison?.[i]?.code); },
  }));
  const links = base.links.map(l => ({ ...l, get label() { return pick(l.label, en.linkLabels?.[l.url] ?? LINK_EN[l.label]); } }));
  const compatibility = {
    ...base.compatibility,
    get statement() { return pick(base.compatibility.statement, en.compatStatement); },
    get source() {
      return isEn()
        ? base.compatibility.source.replace(/^Typings von /, 'Typings of ').replace(/^package\.json von /, 'package.json of ').replace('(JSDoc-Tags)', '(JSDoc tags)')
        : base.compatibility.source;
    },
  };
  const code = {
    get ts() { return pick(base.code.ts, en.code?.ts); },
    get html() { return pick(base.code.html, en.code?.html); },
  };
  const returns = { type: base.returns.type, get description() { return pick(base.returns.description, en.returns); } };

  return {
    ...base,
    get summary() { return pick(base.summary, en.summary); },
    get purpose() { return pick(base.purpose, en.purpose); },
    get tags() { return pick(base.tags, en.tags); },
    get whenUseful() { return pick(base.whenUseful, en.whenUseful); },
    get onChange() { return pick(base.onChange, en.onChange); },
    get pitfalls() { return pick(base.pitfalls, en.pitfalls); },
    get notes() { return pick(base.notes, en.notes); },
    params, inputs, outputs, signatures, comparison, links, compatibility, code, returns,
  };
}
