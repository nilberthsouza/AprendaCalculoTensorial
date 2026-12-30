'use client';
import { useMemo, useState } from 'react';
import { findErrors, generatePuzzle, isSolved, sizeForSolved, type Puzzle } from '@/math/kenken';
import { mulberry32 } from '@/math/mental';

interface Props {
  solvedOf: (n: number) => number;
  totalSolved: number;
  onSolved: (n: number) => void;
}

const newSeed = () => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;

export function KenKenGame({ solvedOf, totalSolved, onSolved }: Props) {
  const [size, setSize] = useState(() => sizeForSolved(totalSolved));
  const [seed, setSeed] = useState(newSeed);
  const puzzle: Puzzle = useMemo(() => generatePuzzle(size, mulberry32(seed)), [size, seed]);
  const [grid, setGrid] = useState<number[]>(() => new Array(size * size).fill(0));
  const [sel, setSel] = useState(0);
  const [showErr, setShowErr] = useState(false);
  const [won, setWon] = useState(false);
  const n = puzzle.n;
  // Células “dadas” (gaiola de 1) entram na conferência com o valor do alvo.
  const merge = (g: number[]) => g.map((v, i) => { const c = puzzle.cages.find((x) => x.cells[0] === i && x.cells.length === 1); return c ? c.target : v; });

  const reset = (sz: number) => {
    setSize(sz);
    setSeed(newSeed());
    setGrid(new Array(sz * sz).fill(0));
    setSel(0);
    setShowErr(false);
    setWon(false);
  };

  const set = (i: number, v: number) => {
    if (won || puzzle.cages.some((c) => c.op === '' && c.cells[0] === i)) return;
    const g = grid.map((x, k) => (k === i ? v : x));
    setGrid(g);
    if (isSolved(puzzle, merge(g))) {
      setWon(true);
      onSolved(n);
    }
  };

  const errs = useMemo(() => findErrors(puzzle, merge(grid)), [puzzle, grid]); // eslint-disable-line react-hooks/exhaustive-deps
  const cageIdx = useMemo(() => {
    const m = new Array<number>(n * n);
    puzzle.cages.forEach((c, k) => c.cells.forEach((i) => (m[i] = k)));
    return m;
  }, [puzzle, n]);
  const given = (i: number) => puzzle.cages[cageIdx[i]!]!.op === '';
  const value = (i: number) => (given(i) ? puzzle.cages[cageIdx[i]!]!.target : grid[i]!);

  const onKey = (e: React.KeyboardEvent) => {
    const r = Math.floor(sel / n), c = sel % n;
    if (e.key >= '1' && e.key <= String(n)) set(sel, Number(e.key));
    else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') set(sel, 0);
    else if (e.key === 'ArrowRight') setSel(r * n + Math.min(n - 1, c + 1));
    else if (e.key === 'ArrowLeft') setSel(r * n + Math.max(0, c - 1));
    else if (e.key === 'ArrowDown') setSel(Math.min(n - 1, r + 1) * n + c);
    else if (e.key === 'ArrowUp') setSel(Math.max(0, r - 1) * n + c);
    else return;
    e.preventDefault();
  };

  const hint = () => {
    const i = grid.findIndex((v, k) => !given(k) && v !== puzzle.solution[k]);
    if (i >= 0) set(i, puzzle.solution[i]!);
  };

  return (
    <section className="mm-panel" aria-label="KenKen">
      <h2>KenKen infinito</h2>
      <p className="mm-muted">
        Preencha cada linha e coluna com 1 a {n}, sem repetir. O número e o sinal no canto de cada gaiola dizem o que as células dela devem produzir (+, −, ×, ÷). Sempre há uma única solução. Resolvidos: {solvedOf(n)} de tamanho {n}.
      </p>
      <div className="mm-chips" role="radiogroup" aria-label="Tamanho">
        {[3, 4, 5, 6].map((s) => (
          <button key={s} role="radio" aria-checked={size === s} className={`chip ${size === s ? 'chip-on' : ''}`} onClick={() => reset(s)}>
            {s}×{s}
          </button>
        ))}
      </div>
      <div className="kk-grid" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }} role="grid" aria-label="Tabuleiro" tabIndex={0} onKeyDown={onKey}>
        {Array.from({ length: n * n }, (_, i) => {
          const k = cageIdx[i]!;
          const cg = puzzle.cages[k]!;
          const r = Math.floor(i / n), c = i % n;
          const edge = (j: number, ok: boolean) => (ok && cageIdx[j] === k ? '1px' : '3px');
          const label = cg.cells[0] === i ? `${cg.target}${cg.op}` : '';
          const bad = showErr && (errs.cells.has(i) || errs.cages.has(k));
          return (
            <button
              key={i}
              role="gridcell"
              aria-label={`Linha ${r + 1}, coluna ${c + 1}${label ? `, gaiola ${label}` : ''}, valor ${value(i) || 'vazio'}`}
              className={`kk-cell ${sel === i ? 'kk-sel' : ''} ${bad ? 'kk-bad' : ''} ${given(i) ? 'kk-given' : ''}`}
              style={{ borderTopWidth: edge(i - n, r > 0), borderBottomWidth: edge(i + n, r < n - 1), borderLeftWidth: edge(i - 1, c > 0), borderRightWidth: edge(i + 1, c < n - 1) }}
              onClick={() => setSel(i)}
            >
              <small className="kk-label">{given(i) ? '' : label}</small>
              <span>{value(i) || ''}</span>
            </button>
          );
        })}
      </div>
      <div className="mm-chips" aria-label="Teclado numérico">
        {Array.from({ length: n }, (_, v) => (
          <button key={v} className="chip" onClick={() => set(sel, v + 1)}>{v + 1}</button>
        ))}
        <button className="chip" onClick={() => set(sel, 0)} aria-label="Apagar">⌫</button>
      </div>
      <div className="mm-row">
        <button className="btn btn-secondary" onClick={() => setShowErr(true)}>Conferir</button>
        <button className="btn btn-secondary" onClick={hint}>Dica</button>
        <button className="btn btn-primary" onClick={() => reset(size)}>Novo</button>
      </div>
      {showErr && !won && (errs.cells.size + errs.cages.size === 0 ? <p className="mm-ok" role="status">Sem conflitos até agora.</p> : <p className="mm-bad" role="status">Há conflitos (em vermelho).</p>)}
      {won && (
        <p className="mm-ok" role="status">
          🎉 Resolvido! {n < 6 ? <button className="btn-link" onClick={() => reset(Math.min(6, n + 1))}>Tentar {n + 1}×{n + 1}</button> : null}
        </p>
      )}
    </section>
  );
}
