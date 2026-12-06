/** Interpretação tolerante de respostas escritas. Independente de UI. */

const NUM = /^[+-]?(\d+(\.\d+)?|\.\d+)(\/[+-]?\d+(\.\d+)?)?$/;

/** Aceita "3", "-2", "0.5", "1/2", "-3/4", e vírgula decimal ("0,5"). */
export function parseNumber(raw: string): number | null {
  const s = raw.trim().replace(/\s+/g, '').replace(/,/g, '.').replace('−', '-');
  if (!NUM.test(s)) return null;
  const [a, b] = s.split('/');
  const num = Number(a);
  if (b === undefined) return Number.isFinite(num) ? num : null;
  const den = Number(b);
  if (den === 0 || !Number.isFinite(den)) return null;
  return num / den;
}

function splitList(inner: string): string[] {
  // separadores: ponto-e-vírgula, vírgula ou espaços (decimais usam ponto)
  const s = inner.trim();
  if (s.includes(';')) return s.split(';').map((x) => x.trim()).filter(Boolean);
  if (s.includes(',')) return s.split(',').map((x) => x.trim()).filter(Boolean);
  return s.split(/\s+/).filter(Boolean);
}

/** Aceita "(2,3)", "[2, 3]", "2 3", "2;3", "(1/2, 3)". */
export function parseVector(raw: string): number[] | null {
  const s = raw.trim().replace(/^[\[(<{]+/, '').replace(/[\])>}]+$/, '');
  if (!s) return null;
  const parts = splitList(s);
  const out: number[] = [];
  for (const p of parts) {
    const n = parseNumber(p);
    if (n === null) return null;
    out.push(n);
  }
  return out.length ? out : null;
}

/** Aceita "[[1,2],[3,4]]", "1 2; 3 4", "1,2;3,4", "(1 2)(3 4)", "[1 2; 3 4]". */
export function parseMatrix(raw: string): number[][] | null {
  let s = raw.trim();
  if (!s) return null;
  let rows: string[];
  if (/[\[(]\s*[\[(]/.test(s)) {
    s = s.replace(/^[\[(]\s*/, '').replace(/\s*[\])]$/, '');
    rows = s.split(/[\])]\s*,?\s*[\[(]/).map((r) => r.replace(/[\[\]()]/g, ''));
  } else if (/[\])]\s*,?\s*[\[(]/.test(s)) {
    rows = s.split(/[\])]\s*,?\s*[\[(]/).map((r) => r.replace(/[\[\]()]/g, ''));
  } else {
    rows = s.replace(/^[\[(]|[\])]$/g, '').split(/;|\n/);
  }
  const m: number[][] = [];
  for (const r of rows) {
    const v = parseVector(r);
    if (!v) return null;
    m.push(v);
  }
  if (!m.length || m.some((r) => r.length !== m[0]!.length)) return null;
  return m;
}

/** Normaliza texto livre: minúsculas, sem acentos, sem pontuação. */
export function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9α-ωx^_\-+*/=()\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
