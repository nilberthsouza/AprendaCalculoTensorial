'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { mulberry32 } from '@/math/mental';
import { digitMatches, digitSequence, digitShowMs, makePairs, type MemoryCard } from '@/math/memory';
import { flashSequence } from '@/math/soroban';

const seed = () => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
type Game = 'digitos' | 'pares' | 'relampago';

interface Props {
  digitsBest: number;
  flashBest: number;
  pairsBest: (n: number) => number;
  onDigits: (n: number) => void;
  onFlash: (n: number) => void;
  onPairs: (n: number, seconds: number) => void;
}

export function MemoryGames(p: Props) {
  const [g, setG] = useState<Game>('digitos');
  return (
    <section className="mm-panel" aria-label="Jogos de memória">
      <h2>Memória numérica</h2>
      <div className="mm-chips" role="radiogroup" aria-label="Jogo">
        {([['digitos', 'Sequência de dígitos'], ['pares', 'Pares conta ↔ resultado'], ['relampago', 'Soma relâmpago']] as [Game, string][]).map(([k, l]) => (
          <button key={k} role="radio" aria-checked={g === k} className={`chip ${g === k ? 'chip-on' : ''}`} onClick={() => setG(k)}>{l}</button>
        ))}
      </div>
      {g === 'digitos' && <Digits best={p.digitsBest} onBest={p.onDigits} />}
      {g === 'pares' && <Pairs best={p.pairsBest} onDone={p.onPairs} />}
      {g === 'relampago' && <Flash best={p.flashBest} onBest={p.onFlash} />}
    </section>
  );
}

/** Mostra N dígitos por um tempo curto; digite-os de volta. Acertou: +1 dígito; errou: −1. */
function Digits({ best, onBest }: { best: number; onBest: (n: number) => void }) {
  const [len, setLen] = useState(4);
  const [target, setTarget] = useState<string | null>(null);
  const [phase, setPhase] = useState<'idle' | 'show' | 'ask' | 'result'>('idle');
  const [typed, setTyped] = useState('');
  const start = () => {
    setTarget(digitSequence(mulberry32(seed()), len));
    setTyped('');
    setPhase('show');
  };
  useEffect(() => {
    if (phase !== 'show') return;
    const id = setTimeout(() => setPhase('ask'), len * digitShowMs(Math.max(1, len - 3)));
    return () => clearTimeout(id);
  }, [phase, len]);
  const ok = target !== null && typed === target;
  return (
    <div>
      <p className="mm-muted">Memorize a sequência (some em instantes) e digite. Recorde: {best} dígitos.</p>
      {phase === 'idle' && <button className="btn btn-primary" onClick={start}>Começar com {len} dígitos</button>}
      {phase === 'show' && <p className="mm-problem mm-digits" data-testid="digits-shown" aria-live="off">{target}</p>}
      {phase === 'ask' && (
        <form onSubmit={(e) => { e.preventDefault(); setPhase('result'); if (typed === target) { onBest(len); } }}>
          <input className="mm-input" autoFocus inputMode="numeric" aria-label="Dígitos lembrados" value={typed} onChange={(e) => setTyped(e.target.value.replace(/\D/g, ''))} />
          <button className="btn btn-primary" type="submit">Conferir</button>
        </form>
      )}
      {phase === 'result' && target && (
        <div role="status">
          <p className={ok ? 'mm-ok' : 'mm-bad'}>{ok ? '✓ Perfeito!' : '✗ Não foi dessa vez.'}</p>
          <p className="mm-digits">{[...target].map((d, i) => <span key={i} className={digitMatches(target, typed)[i] ? 'mm-ok' : 'mm-bad'}>{d}</span>)}</p>
          <button className="btn btn-primary" onClick={() => { setLen(ok ? len + 1 : Math.max(3, len - 1)); setPhase('idle'); }}>Continuar</button>
        </div>
      )}
    </div>
  );
}

/** Jogo da memória: vire duas cartas; combine cada conta com seu resultado. */
function Pairs({ best, onDone }: { best: (n: number) => number; onDone: (n: number, s: number) => void }) {
  const [pairs, setPairs] = useState(6);
  const [round, setRound] = useState(0);
  const cards: MemoryCard[] = useMemo(() => makePairs(mulberry32(seed() + round), pairs), [pairs, round]);
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [moves, setMoves] = useState(0);
  const t0 = useRef(Date.now());
  const [secs, setSecs] = useState<number | null>(null);

  const reset = (n: number) => { setPairs(n); setRound((r) => r + 1); setOpen([]); setDone(new Set()); setMoves(0); setSecs(null); t0.current = Date.now(); };
  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || done.has(cards[i]!.pair)) return;
    const o = [...open, i];
    setOpen(o);
    if (o.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = [cards[o[0]!]!, cards[o[1]!]!];
      setTimeout(() => {
        if (a.pair === b.pair) {
          const d = new Set(done).add(a.pair);
          setDone(d);
          if (d.size === pairs) {
            const s = Math.round((Date.now() - t0.current) / 100) / 10;
            setSecs(s);
            onDone(pairs, s);
          }
        }
        setOpen([]);
      }, 700);
    }
  };
  return (
    <div>
      <p className="mm-muted">Combine cada conta com o resultado. Melhor tempo ({pairs} pares): {best(pairs) ? `${best(pairs)} s` : '—'}.</p>
      <div className="mm-chips" role="radiogroup" aria-label="Pares">
        {[4, 6, 8].map((n) => <button key={n} role="radio" aria-checked={pairs === n} className={`chip ${pairs === n ? 'chip-on' : ''}`} onClick={() => reset(n)}>{n} pares</button>)}
      </div>
      <div className="mm-cards">
        {cards.map((c, i) => {
          const up = open.includes(i) || done.has(c.pair);
          return (
            <button key={c.id} className={`mm-card ${up ? 'mm-up' : ''} ${done.has(c.pair) ? 'mm-done' : ''}`} aria-label={up ? c.text : 'Carta virada para baixo'} onClick={() => flip(i)}>
              {up ? c.text : '?'}
            </button>
          );
        })}
      </div>
      <p>Jogadas: {moves}</p>
      {secs !== null && <p className="mm-ok" role="status">🎉 Terminou em {secs} s e {moves} jogadas. <button className="btn-link" onClick={() => reset(pairs)}>Jogar de novo</button></p>}
    </div>
  );
}

/** Números piscam um a um; some tudo de cabeça (anzan relâmpago). Acertou: mais parcelas. */
function Flash({ best, onBest }: { best: number; onBest: (n: number) => void }) {
  const [count, setCount] = useState(4);
  const [digits, setDigits] = useState(1);
  const [ms, setMs] = useState(1000);
  const [seq, setSeq] = useState<number[]>([]);
  const [i, setI] = useState(-1);
  const [phase, setPhase] = useState<'idle' | 'show' | 'ask' | 'result'>('idle');
  const [typed, setTyped] = useState('');
  const sum = seq.reduce((a, b) => a + b, 0);
  const start = () => { setSeq(flashSequence(mulberry32(seed()), count, digits, digits > 1)); setI(0); setTyped(''); setPhase('show'); };
  useEffect(() => {
    if (phase !== 'show') return;
    if (i >= seq.length) { setPhase('ask'); return; }
    const id = setTimeout(() => setI((x) => x + 1), ms);
    return () => clearTimeout(id);
  }, [phase, i, seq.length, ms]);
  const ok = Number(typed) === sum && typed !== '';
  return (
    <div>
      <p className="mm-muted">Números aparecem um por vez; some tudo de cabeça. Recorde: {best} parcelas.</p>
      {phase === 'idle' && (
        <>
          <label className="mm-row">Velocidade
            <select value={ms} onChange={(e) => setMs(Number(e.target.value))} aria-label="Velocidade">
              <option value={1400}>Lenta</option><option value={1000}>Média</option><option value={600}>Rápida</option><option value={350}>Relâmpago</option>
            </select>
          </label>
          <label className="mm-row">Dígitos
            <select value={digits} onChange={(e) => setDigits(Number(e.target.value))} aria-label="Dígitos por número">
              <option value={1}>1 dígito</option><option value={2}>2 dígitos (com subtrações)</option>
            </select>
          </label>
          <button className="btn btn-primary" onClick={start}>Começar com {count} números</button>
        </>
      )}
      {phase === 'show' && <p className="mm-problem mm-digits" data-testid="flash-shown" aria-live="off">{i >= 0 && i < seq.length ? (seq[i]! < 0 ? `−${-seq[i]!}` : `+${seq[i]}`) : ''}</p>}
      {phase === 'ask' && (
        <form onSubmit={(e) => { e.preventDefault(); setPhase('result'); if (Number(typed) === sum) onBest(count); }}>
          <input className="mm-input" autoFocus inputMode="numeric" aria-label="Soma" value={typed} onChange={(e) => setTyped(e.target.value.replace(/[^\d-]/g, ''))} />
          <button className="btn btn-primary" type="submit">Conferir</button>
        </form>
      )}
      {phase === 'result' && (
        <div role="status">
          <p className={ok ? 'mm-ok' : 'mm-bad'}>{ok ? '✓ Certo!' : `✗ A soma era ${sum}.`}</p>
          <p className="mm-muted">{seq.map((v) => (v < 0 ? `− ${-v}` : `+ ${v}`)).join(' ')} = {sum}</p>
          <button className="btn btn-primary" onClick={() => { setCount(ok ? count + 1 : Math.max(3, count - 1)); setPhase('idle'); }}>Continuar</button>
        </div>
      )}
    </div>
  );
}
