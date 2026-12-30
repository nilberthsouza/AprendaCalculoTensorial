/**
 * Calculadora do rascunho: avalia uma expressão digitada (`+ − × ÷ ^`, parênteses, `sqrt`, `pi`, vírgula decimal)
 * por um analisador próprio — nunca `eval`. Independente de UI. Devolve `null` se a expressão for inválida
 * ou o resultado não for um número finito.
 */
type Tok = { t: 'num'; v: number } | { t: 'op'; v: string } | { t: 'id'; v: string };

function tokenize(src: string): Tok[] | null {
  const s = src.replace(/,/g, '.').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/[−–]/g, '-').replace(/√/g, 'sqrt').replace(/π/g, 'pi').replace(/\s+/g, '');
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i]!;
    if (/[0-9.]/.test(ch)) {
      const m = /^(\d+(\.\d*)?|\.\d+)/.exec(s.slice(i));
      if (!m) return null;
      out.push({ t: 'num', v: Number(m[0]) });
      i += m[0].length;
    } else if (/[a-z]/i.test(ch)) {
      const m = /^[a-z]+/i.exec(s.slice(i))!;
      out.push({ t: 'id', v: m[0].toLowerCase() });
      i += m[0].length;
    } else if ('+-*/^()'.includes(ch)) {
      out.push({ t: 'op', v: ch });
      i++;
    } else return null;
  }
  return out;
}

export function calculate(src: string): number | null {
  const toks = tokenize(src);
  if (!toks || !toks.length) return null;
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => peek()?.t === 'op' && peek()!.v === v;
  const fail = (): never => {
    throw new Error('expressão inválida');
  };

  // expr := term (('+'|'-') term)* ; term := unary (('*'|'/') unary | implícito)* ; unary := ('-'|'+') unary | power
  // power := atom ('^' unary)? ; atom := num | pi | sqrt atom | '(' expr ')'
  const expr = (): number => {
    let v = term();
    while (isOp('+') || isOp('-')) v = toks[p++]!.v === '+' ? v + term() : v - term();
    return v;
  };
  const startsAtom = () => peek() && (peek()!.t === 'num' || peek()!.t === 'id' || isOp('('));
  const term = (): number => {
    let v = unary();
    for (;;) {
      if (isOp('*')) { p++; v *= unary(); }
      else if (isOp('/')) { p++; v /= unary(); }
      else if (startsAtom()) v *= power(); // multiplicação implícita: 2(3+4), 2pi
      else return v;
    }
  };
  const unary = (): number => {
    if (isOp('-')) { p++; return -unary(); }
    if (isOp('+')) { p++; return unary(); }
    return power();
  };
  const power = (): number => {
    const b = atom();
    if (isOp('^')) { p++; return Math.pow(b, unary()); }
    return b;
  };
  const atom = (): number => {
    const t = toks[p++];
    if (!t) return fail();
    if (t.t === 'num') return t.v;
    if (t.t === 'id') {
      if (t.v === 'pi') return Math.PI;
      if (t.v === 'sqrt') return Math.sqrt(atom());
      return fail();
    }
    if (t.v === '(') {
      const v = expr();
      if (!isOp(')')) fail();
      p++;
      return v;
    }
    return fail();
  };

  try {
    const v = expr();
    if (p !== toks.length || !Number.isFinite(v)) return null;
    return v;
  } catch {
    return null;
  }
}

/** Formata o resultado com vírgula decimal e sem ruído de ponto flutuante (até 10 casas). */
export function formatResult(v: number): string {
  const r = Math.round(v * 1e10) / 1e10;
  return String(r).replace('.', ',');
}
