/**
 * Tiny, dependency-free syntax highlighter for the TypeScript and Angular template
 * snippets shown on this site. It only wraps tokens in <span class="tok-*">, all
 * text is HTML-escaped first, so the result is safe for [innerHTML].
 */

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const span = (cls: string, text: string) => `<span class="tok-${cls}">${escape(text)}</span>`;

const TS_KEYWORDS = new Set([
  'import', 'from', 'export', 'class', 'const', 'let', 'var', 'readonly', 'private', 'protected', 'public',
  'constructor', 'return', 'new', 'if', 'else', 'for', 'of', 'in', 'await', 'async', 'function', 'type',
  'interface', 'extends', 'declare', 'typeof', 'keyof', 'infer', 'this', 'true', 'false', 'null', 'undefined',
  'void', 'break', 'static', 'implements', 'as', 'is', 'never', 'unknown', 'any', 'number', 'string', 'boolean',
]);

const TS_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\[\s\S]|[^`\\])*`|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|(@[A-Za-z]+)|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=\s*(?:<[^<>()]*>)?\s*\()|([A-Za-z_$][\w$]*)|([{}()[\];,.:<>=+\-*/%!?&|]+)/g;

export function highlightTs(code: string): string {
  let out = '';
  let last = 0;
  for (const m of code.matchAll(TS_RE)) {
    out += escape(code.slice(last, m.index));
    last = m.index! + m[0].length;
    const [text, comment, str, deco, num, fn, word, punct] = m;
    if (comment) out += span('comment', text);
    else if (str) out += span('string', text);
    else if (deco) out += span('atrule', text);
    else if (num) out += span('num', text);
    else if (fn) out += TS_KEYWORDS.has(fn) ? span('keyword', text) : span('fn', text);
    else if (word) {
      if (TS_KEYWORDS.has(word)) out += span('keyword', text);
      else if (/^[A-Z]/.test(word)) out += span('type', text);
      else out += escape(text);
    } else if (punct) out += span('punct', text);
    else out += escape(text);
  }
  return out + escape(code.slice(last));
}

const HTML_RE = /(<!--[\s\S]*?-->)|(\{\{[\s\S]*?\}\})|(@(?:if|else|for|switch|case|default|empty|let|defer)\b)|(<\/?)([a-zA-Z][\w-]*)|([\[(#*]?[a-zA-Z][\w.\-$]*[\])]?)(=)("[^"]*")|(\/?>)/g;

export function highlightHtml(code: string): string {
  let out = '';
  let last = 0;
  for (const m of code.matchAll(HTML_RE)) {
    out += escape(code.slice(last, m.index));
    last = m.index! + m[0].length;
    const [text, comment, interp, block, open, tag, attr, eq, val, close] = m;
    if (comment) out += span('comment', text);
    else if (interp) out += span('fn', text);
    else if (block) out += span('atrule', text);
    else if (tag) out += span('punct', open) + span('tag', tag);
    else if (attr) {
      const binding = /^[\[(#*]/.test(attr);
      out += span(binding ? 'prop' : 'attr', attr) + span('punct', eq) + span(binding ? 'fn' : 'string', val);
    } else if (close) out += span('punct', text);
    else out += escape(text);
  }
  return out + escape(code.slice(last));
}

export function highlight(code: string, lang: 'ts' | 'html'): string {
  return lang === 'ts' ? highlightTs(code) : highlightHtml(code);
}
