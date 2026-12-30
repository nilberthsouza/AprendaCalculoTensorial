'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { checkAnswer, fmt, makeProblem, mulberry32, nextLevel, OPS, OP_LABEL, pointsFor, MAX_LEVEL, type Op, type Problem } from '@/math/mental';

export const ROUND_SECONDS = 60;
type Key = Op | 'mix';

interface Entry {
  text: string;
  given: string;
  answer: number;
  ok: boolean;
  seconds: number;
  hint: string;
  op: Op;
}

interface Props {
  bestOf: (k: Key) => number;
  levelOf: (k: Key) => number;
  onFinish: (key: Key, score: number, level: number) => void;
}

/** Rodada de 60 s: resposta digitada + Enter; nível adaptativo (3 acertos sobem, 2 erros descem). */
export function SpeedDrill({ bestOf, levelOf, onFinish }: Props) {
  const [key, setKey] = useState<Key>('add');
  const [phase, setPhase] = useState<'idle' | 'run' | 'done'>('idle');
  const [startLevel, setStartLevel] = useState(1);
  const [left, setLeft] = useState(ROUND_SECONDS);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [input, setInput] = useState('');
  const [log, setLog] = useState<Entry[]>([]);
  const [score, setScore] = useState(0);
  const [flash, setFlash] = useState<Entry | null>(null);
  const st = useRef({ level: 1, right: 0, wrong: 0, streak: 0, wrongRun: 0, climb: 0, best: 0, t0: 0, rng: mulberry32(1), op: 'add' as Op });
  const inputRef = useRef<HTMLInputElement>(null);

  const next = useCallback((k: Key) => {
    const s = st.current;
    const op = k === 'mix' ? OPS[Math.floor(s.rng() * OPS.length)]! : k;
    s.op = op;
    s.t0 = Date.now();
    setProblem(makeProblem(op, s.level, s.rng));
    setInput('');
  }, []);

  const start = () => {
    const s = st.current;
    s.level = startLevel;
    s.right = s.wrong = s.streak = s.wrongRun = s.climb = s.best = 0;
    s.rng = mulberry32((Date.now() ^ (Math.random() * 1e9)) >>> 0);
    setLog([]);
    setScore(0);
    setFlash(null);
    setLeft(ROUND_SECONDS);
    setPhase('run');
    next(key);
  };

  useEffect(() => {
    if (phase !== 'run') return;
    const id = setInterval(() => setLeft((x) => Math.max(0, x - 1)), 1000);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'run' && left === 0) {
      setPhase('done');
      onFinish(key, score, st.current.level);
    }
  }, [left, phase, key, score, onFinish]);

  useEffect(() => {
    if (phase === 'run') inputRef.current?.focus();
  }, [phase, problem]);

  const submit = (skip = false) => {
    if (!problem || phase !== 'run') return;
    const s = st.current;
    const seconds = (Date.now() - s.t0) / 1000;
    const ok = !skip && checkAnswer(problem, input);
    const pts = pointsFor(problem.level, ok, seconds);
    const e: Entry = { text: problem.text, given: skip ? '—' : input, answer: problem.answer, ok, seconds, hint: problem.hint, op: problem.op };
    setLog((l) => [...l, e]);
    setFlash(e);
    setScore((x) => x + pts);
    if (ok) {
      s.right++;
      s.streak++;
      s.wrongRun = 0;
      s.best = Math.max(s.best, s.streak);
      s.climb++;
      s.level = nextLevel(s.level, s.climb, 0);
      if (s.climb >= 3) s.climb = 0;
    } else {
      s.wrong++;
      s.streak = 0;
      s.climb = 0;
      s.wrongRun++;
      s.level = nextLevel(s.level, 0, s.wrongRun);
      if (s.wrongRun >= 2) s.wrongRun = 0;
    }
    next(key);
  };

  if (phase === 'idle')
    return (
      <section className="mm-panel" aria-label="Treino veloz">
        <h2>Treino veloz — 60 segundos</h2>
        <p className="mm-muted">Digite a resposta e pressione Enter. 3 acertos seguidos sobem o nível; 2 erros seguidos descem. Frações (7/4) e vírgula (1,75) são aceitas.</p>
        <div className="mm-chips" role="radiogroup" aria-label="Operação">
          {([...OPS, 'mix'] as Key[]).map((k) => (
            <button key={k} role="radio" aria-checked={key === k} className={`chip ${key === k ? 'chip-on' : ''}`} onClick={() => { setKey(k); setStartLevel(Math.max(1, levelOf(k) - 1)); }}>
              {k === 'mix' ? 'Misto' : OP_LABEL[k]}
              <small> · recorde {bestOf(k)}</small>
            </button>
          ))}
        </div>
        <label className="mm-row">
          Nível inicial
          <input type="range" min={1} max={MAX_LEVEL} value={startLevel} onChange={(e) => setStartLevel(Number(e.target.value))} aria-label="Nível inicial" />
          <b>{startLevel}</b>
        </label>
        <button className="btn btn-primary" onClick={start}>Começar</button>
      </section>
    );

  if (phase === 'done') {
    const right = log.filter((x) => x.ok).length;
    const avg = log.length ? log.reduce((a, x) => a + x.seconds, 0) / log.length : 0;
    const misses = log.filter((x) => !x.ok).slice(-5);
    return (
      <section className="mm-panel" aria-label="Resultado">
        <h2>Tempo! {score} pontos</h2>
        <p data-testid="drill-summary">
          {right} de {log.length} certas · tempo médio {fmt(Math.round(avg * 10) / 10)} s · melhor sequência {st.current.best} · recorde {Math.max(bestOf(key), score)}
        </p>
        {misses.length > 0 && (
          <>
            <h3>Para rever</h3>
            <ul className="mm-misses">
              {misses.map((m, i) => (
                <li key={i}>
                  <b>{m.text}</b> = {fmt(m.answer)} <span className="mm-muted">(você: {m.given || '—'}) — {m.hint}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        <button className="btn btn-primary" onClick={() => setPhase('idle')}>Jogar de novo</button>
      </section>
    );
  }

  return (
    <section className="mm-panel" aria-label="Rodada em andamento">
      <div className="mm-hud">
        <span aria-label="Tempo restante" data-testid="drill-time">⏱ {left}s</span>
        <span>⭐ {score}</span>
        <span>Nível {st.current.level}</span>
      </div>
      <div className="mm-bar" aria-hidden><i style={{ width: `${(left / ROUND_SECONDS) * 100}%` }} /></div>
      <form onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <p className="mm-problem" data-testid="drill-problem">{problem?.text}</p>
        <div className="mm-row">
          <input ref={inputRef} className="mm-input" inputMode="decimal" autoComplete="off" aria-label="Sua resposta" value={input} onChange={(e) => setInput(e.target.value)} />
          <button className="btn btn-primary" type="submit">OK</button>
          <button className="btn btn-secondary" type="button" onClick={() => submit(true)}>Pular</button>
        </div>
      </form>
      {flash && (
        <p className={`mm-flash ${flash.ok ? 'mm-ok' : 'mm-bad'}`} role="status">
          {flash.ok ? '✓ ' : '✗ '}
          {flash.text} = {fmt(flash.answer)}
          {!flash.ok && <span className="mm-muted"> — {flash.hint}</span>}
        </p>
      )}
    </section>
  );
}
