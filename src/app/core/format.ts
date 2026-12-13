/** Short, human readable representation of any signal value. */
export function formatValue(v: unknown, max = 60): string {
  let s: string;
  if (typeof v === 'string') s = `"${v}"`;
  else if (v === undefined) s = 'undefined';
  else if (typeof v === 'number') s = Number.isInteger(v) ? String(v) : v.toFixed(2);
  else if (typeof v === 'function') s = 'ƒ()';
  else {
    try {
      s = JSON.stringify(v);
    } catch {
      s = String(v);
    }
  }
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}

/** Very short label for marbles. */
export function marbleLabel(v: unknown): string {
  if (typeof v === 'string') return v.length > 7 ? '…' + v.slice(-6) : v || '∅';
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : v.toFixed(1);
  if (typeof v === 'boolean') return v ? '✓' : '✗';
  return formatValue(v, 4);
}
