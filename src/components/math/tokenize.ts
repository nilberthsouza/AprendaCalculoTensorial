export type Token =
  | { t: 'text'; v: string }
  | { t: 'bold'; v: string }
  | { t: 'math'; v: string; display: boolean };

/**
 * Divide texto com matemática em tokens. Sintaxe: `$...$` (inline), `$$...$$` (display), `**negrito**`.
 * Um `$` sem par é tratado como texto.
 */
export function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let buf = '';
  const flush = () => {
    if (buf) out.push({ t: 'text', v: buf });
    buf = '';
  };
  let i = 0;
  while (i < src.length) {
    if (src.startsWith('$$', i)) {
      const end = src.indexOf('$$', i + 2);
      if (end > -1) {
        flush();
        out.push({ t: 'math', v: src.slice(i + 2, end), display: true });
        i = end + 2;
        continue;
      }
    }
    if (src[i] === '$') {
      const end = src.indexOf('$', i + 1);
      if (end > -1) {
        flush();
        out.push({ t: 'math', v: src.slice(i + 1, end), display: false });
        i = end + 1;
        continue;
      }
    }
    if (src.startsWith('**', i)) {
      const end = src.indexOf('**', i + 2);
      if (end > -1) {
        flush();
        out.push({ t: 'bold', v: src.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }
    buf += src[i];
    i++;
  }
  flush();
  return out;
}
