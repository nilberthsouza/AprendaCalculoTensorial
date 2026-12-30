'use client';
import { useState } from 'react';
import { mulberry32, randInt } from '@/math/mental';
import { addDigitKind, addDigitMove, emptySoroban, sorobanFromNumber, sorobanValue, toggleBead, type Soroban } from '@/math/soroban';

const RODS = 5;
const H = 190, BAR = 62, W = 50;

/** Soroban clicável: contas do céu valem 5 (1 por haste), contas da terra valem 1 (4 por haste). */
export function SorobanBoard({ value, onChange, label = 'Soroban' }: { value: Soroban; onChange: (s: Soroban) => void; label?: string }) {
  return (
    <svg className="soroban" viewBox={`0 0 ${value.length * W + 20} ${H}`} role="group" aria-label={label}>
      <rect x="2" y="2" width={value.length * W + 16} height={H - 4} rx="10" className="sb-frame" />
      <rect x="2" y={BAR - 4} width={value.length * W + 16} height="8" className="sb-bar" />
      {value.map((r, i) => {
        const x = 10 + i * W + W / 2;
        const place = value.length - 1 - i;
        return (
          <g key={i}>
            <line x1={x} y1="8" x2={x} y2={H - 8} className="sb-rod" />
            <circle cx={x} cy={BAR} r="2.5" className="sb-dot" />
            <ellipse
              role="button" tabIndex={0} aria-pressed={r.heaven === 1} aria-label={`Haste 10^${place}, conta do céu (vale 5)`}
              cx={x} cy={r.heaven ? BAR - 18 : 20} rx="17" ry="10" className={`sb-bead ${r.heaven ? 'sb-on' : ''}`}
              onClick={() => onChange(toggleBead(value, i, 'heaven'))}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onChange(toggleBead(value, i, 'heaven')); } }}
            />
            {[0, 1, 2, 3].map((j) => {
              const on = j < r.earth;
              return (
                <ellipse
                  key={j} role="button" tabIndex={0} aria-pressed={on} aria-label={`Haste 10^${place}, conta da terra ${j + 1}`}
                  cx={x} cy={on ? BAR + 18 + j * 21 : 118 + j * 21} rx="17" ry="10" className={`sb-bead ${on ? 'sb-on' : ''}`}
                  onClick={() => onChange(toggleBead(value, i, 'earth', j))}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onChange(toggleBead(value, i, 'earth', j)); } }}
                />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/** Jogadas da soma por haste, da mais significativa à menos, acompanhando o vai-um real. */
function addSteps(start: number, add: number) {
  const cur = String(start).padStart(RODS, '0').split('').map(Number);
  const dig = String(add).padStart(RODS, '0').split('').map(Number);
  const out: { place: number; cur: number; d: number; kind: string; move: string }[] = [];
  dig.forEach((d, i) => {
    if (d === 0) return;
    out.push({ place: 10 ** (RODS - 1 - i), cur: cur[i]!, d, kind: addDigitKind(cur[i]!, d), move: addDigitMove(cur[i]!, d) });
    cur[i] = cur[i]! + d;
    for (let k = i; k > 0 && cur[k]! >= 10; k--) {
      cur[k] = cur[k]! - 10;
      cur[k - 1] = cur[k - 1]! + 1;
    }
  });
  return out;
}

type Mode = 'livre' | 'montar' | 'somar';

export function SorobanGame({ solved, onSolved }: { solved: number; onSolved: () => void }) {
  const [mode, setMode] = useState<Mode>('livre');
  const [board, setBoard] = useState<Soroban>(() => emptySoroban(RODS));
  const [task, setTask] = useState<{ start: number; add: number } | null>(null);
  const [msg, setMsg] = useState('');
  const value = sorobanValue(board);

  const newTask = (m: Mode) => {
    const rng = mulberry32((Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0);
    setMsg('');
    if (m === 'montar') {
      setTask({ start: 0, add: randInt(rng, 1, 99999) });
      setBoard(emptySoroban(RODS));
    } else if (m === 'somar') {
      const start = randInt(rng, 10, 9999);
      setTask({ start, add: randInt(rng, 5, 999) });
      setBoard(sorobanFromNumber(start, RODS)!);
    } else setTask(null);
  };
  const choose = (m: Mode) => {
    setMode(m);
    if (m === 'livre') { setTask(null); setBoard(emptySoroban(RODS)); setMsg(''); } else newTask(m);
  };
  const target = task ? task.start + task.add : 0;
  const check = () => {
    if (!task) return;
    if (value === target) {
      setMsg('✓ Correto!');
      onSolved();
      setTimeout(() => newTask(mode), 900);
    } else setMsg(`Ainda não: o soroban mostra ${value}.`);
  };
  // Explicação por haste da soma `task.add` sobre `task.start`, do dígito mais significativo ao menos.
  const steps = task && mode === 'somar' ? addSteps(task.start, task.add) : [];

  return (
    <section className="mm-panel" aria-label="Soroban">
      <h2>Soroban e anzan</h2>
      <p className="mm-muted">
        Qual treinar? <b>Soroban (japonês)</b>: 1 conta no céu + 4 na terra por haste, dígitos 0–9 sem ambiguidade — é o padrão do anzan (ábaco mental). O suanpan chinês tem 2 + 5 contas, o que sobra para somas em base 16, mas torna o treino mental mais lento. Comece movendo as contas de verdade, depois feche os olhos e “veja” o ábaco (anzan). Resolvidos: {solved}.
      </p>
      <div className="mm-chips" role="radiogroup" aria-label="Modo">
        {([['livre', 'Livre'], ['montar', 'Montar o número'], ['somar', 'Somar no soroban']] as [Mode, string][]).map(([m, l]) => (
          <button key={m} role="radio" aria-checked={mode === m} className={`chip ${mode === m ? 'chip-on' : ''}`} onClick={() => choose(m)}>{l}</button>
        ))}
      </div>
      {mode === 'montar' && task && <p className="mm-problem">Monte <b data-testid="sb-target">{task.add}</b></p>}
      {mode === 'somar' && task && <p className="mm-problem">O soroban mostra {task.start}. Some <b data-testid="sb-target">{task.add}</b>.</p>}
      <SorobanBoard value={board} onChange={setBoard} />
      {(mode === 'livre' || msg) && <p data-testid="sb-value" className="mm-value">Valor: {value}</p>}
      {mode !== 'livre' && (
        <div className="mm-row">
          <button className="btn btn-primary" onClick={check}>Conferir</button>
          <button className="btn btn-secondary" onClick={() => newTask(mode)}>Outro</button>
          <button className="btn btn-secondary" onClick={() => setBoard(emptySoroban(RODS))}>Zerar</button>
        </div>
      )}
      {msg && <p className={msg.startsWith('✓') ? 'mm-ok' : 'mm-bad'} role="status">{msg}</p>}
      {steps.length > 0 && (
        <details>
          <summary>Ver a técnica haste a haste</summary>
          <ul>
            {steps.map((s, i) => (
              <li key={i}>Casa {s.place}: {s.cur} + {s.d} → {s.kind} ({s.move})</li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
