'use client';
import { useMemo, useState, useEffect, useRef } from 'react';
import { EXERCISE_TYPE_LABEL, type Exercise } from '@/types/curriculum';
import { evaluate, type Evaluation, type Response } from '@/engine/exercise-engine/evaluate';
import { shuffleDifferent } from '@/engine/exercise-engine/shuffle';
import { RichText } from '../math/RichText';
import { Tex } from '../math/Tex';
import { Visual } from '../visualizations/registry';

interface Props {
  exercise: Exercise;
  /** Chamado uma vez, ao enviar uma resposta válida. */
  onSubmit: (correct: boolean) => void;
  /** Chamado quando o aluno clica em Continuar após o feedback. */
  onContinue: () => void;
  /** Nota extra no feedback de erro (ex.: o exercício voltará). */
  retryNote?: string;
  isLast?: boolean;
}

export function ExerciseView({ exercise, onSubmit, onContinue, retryNote, isLast }: Props) {
  const [response, setResponse] = useState<Response | null>(null);
  const [result, setResult] = useState<Evaluation | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [invalidMsg, setInvalidMsg] = useState<string | null>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (result) feedbackRef.current?.focus();
  }, [result]);

  const locked = result !== null;
  const canSubmit = response !== null && !locked && isComplete(exercise, response);

  const submit = () => {
    if (!response || locked) return;
    const ev = evaluate(exercise, response);
    if (ev.invalid) {
      setInvalidMsg('Não consegui entender o formato da resposta. Veja o exemplo no campo e tente de novo.');
      return;
    }
    setInvalidMsg(null);
    setResult(ev);
    onSubmit(ev.correct);
  };

  return (
    <section className="exercise" aria-labelledby={`ex-${exercise.id}-t`}>
      <p className="exercise-kind" id={`ex-${exercise.id}-t`}>
        {exercise.recallOf ? 'Retomada · ' : ''}{kindLabel(exercise)} · nível {exercise.difficulty}
      </p>
      <h2 className="exercise-prompt">
        <RichText text={exercise.prompt} />
      </h2>
      {exercise.math && <Tex tex={exercise.math} display className="exercise-math" />}
      {exercise.visual && <Visual spec={exercise.visual} />}

      <div className="answer-area">
        <AnswerInput exercise={exercise} locked={locked} result={result} onChange={setResponse} onEnter={submit} />
      </div>

      {exercise.hint && !locked && (
        <div className="hint">
          {showHint ? (
            <p>
              💡 <RichText text={exercise.hint} />
            </p>
          ) : (
            <button type="button" className="btn-link" onClick={() => setShowHint(true)}>
              Mostrar dica
            </button>
          )}
        </div>
      )}
      {invalidMsg && (
        <p role="alert" className="invalid-msg">
          {invalidMsg}
        </p>
      )}

      {!locked ? (
        <div className="action-bar">
          <button type="button" className="btn btn-primary" disabled={!canSubmit} onClick={submit}>
            Verificar
          </button>
        </div>
      ) : (
        <div ref={feedbackRef} tabIndex={-1} role="status" aria-live="polite" className={`feedback ${result.correct ? 'feedback-ok' : 'feedback-bad'}`}>
          <div className="feedback-body">
            <p className="feedback-title">{result.correct ? '✓ Correto!' : '✗ Resposta incorreta'}</p>
            {!result.correct && (
              <p className="feedback-answer">
                Resposta correta: <RichText text={result.correctAnswer} />
              </p>
            )}
            <p className="feedback-expl">
              <RichText text={exercise.explanation} />
            </p>
            {!result.correct && <p className="feedback-retry">{retryNote ?? 'Vamos praticar este conceito de novo mais adiante.'}</p>}
          </div>
          <button type="button" className={`btn ${result.correct ? 'btn-primary' : 'btn-danger'}`} onClick={onContinue}>
            {isLast ? 'Concluir' : 'Continuar'}
          </button>
        </div>
      )}
    </section>
  );
}

/** Rótulo do formato; as variações de montar (fórmula/matriz) mantêm o formato original por baixo. */
function kindLabel(ex: Exercise): string {
  if (ex.type === 'ordering' && ex.distractors?.length) return 'Montar a fórmula';
  if ((ex.type === 'written' || ex.type === 'mental') && ex.grid) return 'Montar a matriz';
  return EXERCISE_TYPE_LABEL[ex.type];
}

function isComplete(ex: Exercise, r: Response): boolean {
  switch (r.kind) {
    case 'choice':
      return !!r.choice;
    case 'text':
      return r.text.trim().length > 0;
    case 'match':
      return ex.type === 'match' && Object.keys(r.pairs).length === ex.pairs.length;
    case 'order':
      return ex.type === 'ordering' && r.order.length === ex.items.length;
  }
}

function AnswerInput({
  exercise,
  locked,
  result,
  onChange,
  onEnter,
}: {
  exercise: Exercise;
  locked: boolean;
  result: Evaluation | null;
  onChange: (r: Response | null) => void;
  onEnter: () => void;
}) {
  switch (exercise.type) {
    case 'written':
    case 'mental':
      if (exercise.grid && exercise.answer.kind === 'matrix') return <GridAnswer exercise={exercise} grid={exercise.grid} rows={exercise.answer.value.length} cols={exercise.answer.value[0]!.length} locked={locked} onChange={onChange} />;
      return <TextAnswer placeholder={exercise.placeholder} locked={locked} result={result} onChange={onChange} onEnter={onEnter} />;
    case 'match':
      return <MatchAnswer exercise={exercise} locked={locked} onChange={onChange} />;
    case 'ordering':
      return <OrderAnswer exercise={exercise} locked={locked} onChange={onChange} />;
    default:
      return <ChoiceAnswer exercise={exercise} locked={locked} result={result} onChange={onChange} />;
  }
}

function ChoiceAnswer({
  exercise,
  locked,
  result,
  onChange,
}: {
  exercise: Extract<Exercise, { choices: unknown }>;
  locked: boolean;
  result: Evaluation | null;
  onChange: (r: Response | null) => void;
}) {
  const [sel, setSel] = useState<string | null>(null);
  return (
    <div role="radiogroup" aria-label="Alternativas" className="choices">
      {exercise.choices.map((c, i) => {
        const chosen = sel === c.id;
        const isRight = locked && c.id === exercise.correct;
        const isWrong = locked && chosen && !result?.correct;
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={chosen}
            disabled={locked}
            className={`choice ${chosen ? 'choice-on' : ''} ${isRight ? 'choice-right' : ''} ${isWrong ? 'choice-wrong' : ''}`}
            onClick={() => {
              setSel(c.id);
              onChange({ kind: 'choice', choice: c.id });
            }}
          >
            <span className="choice-key" aria-hidden>
              {i + 1}
            </span>
            <span className="choice-label">
              <RichText text={c.label} />
            </span>
          </button>
        );
      })}
    </div>
  );
}

function TextAnswer({
  placeholder,
  locked,
  result,
  onChange,
  onEnter,
}: {
  placeholder?: string;
  locked: boolean;
  result: Evaluation | null;
  onChange: (r: Response | null) => void;
  onEnter: () => void;
}) {
  const [text, setText] = useState('');
  return (
    <div className="text-answer">
      <label htmlFor="answer-input" className="sr-only">
        Sua resposta
      </label>
      <input
        id="answer-input"
        className={`input ${locked ? (result?.correct ? 'input-right' : 'input-wrong') : ''}`}
        type="text"
        inputMode="text"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        disabled={locked}
        value={text}
        placeholder={placeholder ?? 'Digite sua resposta'}
        onChange={(e) => {
          setText(e.target.value);
          onChange({ kind: 'text', text: e.target.value });
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onEnter();
        }}
      />
      <p className="input-help">Frações como 1/2 e vetores como (2, 3) são aceitos. Matrizes: linhas separadas por “;”.</p>
    </div>
  );
}

function MatchAnswer({ exercise, locked, onChange }: { exercise: Extract<Exercise, { type: 'match' }>; locked: boolean; onChange: (r: Response | null) => void }) {
  const rights = useMemo(() => shuffleDifferent(exercise.pairs.map((p) => p.right), exercise.id), [exercise]);
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [activeLeft, setActiveLeft] = useState<string | null>(null);
  const colorOf = (left: string) => exercise.pairs.findIndex((p) => p.left === left) % 6;
  const dragLeft = useRef<string | null>(null);
  const rightUsedBy = (right: string) => Object.entries(pairs).find(([, r]) => r === right)?.[0];

  const update = (next: Record<string, string>) => {
    setPairs(next);
    onChange({ kind: 'match', pairs: next });
  };
  const clickLeft = (left: string) => {
    if (locked) return;
    if (pairs[left]) {
      const { [left]: _drop, ...rest } = pairs;
      void _drop;
      update(rest);
      setActiveLeft(left);
    } else setActiveLeft(left === activeLeft ? null : left);
  };
  const clickRight = (right: string) => {
    if (locked) return;
    const used = rightUsedBy(right);
    if (used) {
      const { [used]: _drop, ...rest } = pairs;
      void _drop;
      update(rest);
      return;
    }
    if (!activeLeft) return;
    update({ ...pairs, [activeLeft]: right });
    setActiveLeft(null);
  };
  return (
    <div className="match">
      <p className="match-help">Arraste um item da esquerda até o correspondente da direita, ou toque em um e depois no outro.</p>
      <div className="match-cols">
        <ul className="match-col" aria-label="Coluna esquerda">
          {exercise.pairs.map((p) => (
            <li key={p.left}>
              <button type="button" disabled={locked} draggable={!locked} onDragStart={(e) => startDrag(e, () => (dragLeft.current = p.left))} aria-pressed={activeLeft === p.left} className={`match-item ${activeLeft === p.left ? 'match-active' : ''} ${pairs[p.left] ? `match-paired pair-${colorOf(p.left)}` : ''}`} onClick={() => clickLeft(p.left)}>
                <RichText text={p.left} />
              </button>
            </li>
          ))}
        </ul>
        <ul className="match-col" aria-label="Coluna direita">
          {rights.map((rt) => {
            const used = rightUsedBy(rt);
            return (
              <li key={rt}>
                <button
                  type="button"
                  disabled={locked}
                  className={`match-item ${used ? `match-paired pair-${colorOf(used)}` : ''}`}
                  onClick={() => clickRight(rt)}
                  onDragOver={(e) => !locked && e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const l = dragLeft.current;
                    dragLeft.current = null;
                    if (locked || !l || rightUsedBy(rt)) return;
                    update({ ...pairs, [l]: rt });
                    setActiveLeft(null);
                  }}
                >
                  <RichText text={rt} />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

/** Inicia um arraste HTML5 (o `setData` é exigido pelo Firefox). */
function startDrag(e: React.DragEvent, remember: () => void) {
  e.dataTransfer?.setData('text/plain', 'x');
  if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
  remember();
}

type Drag = { item: string; from: number | null };

function OrderAnswer({ exercise, locked, onChange }: { exercise: Extract<Exercise, { type: 'ordering' }>; locked: boolean; onChange: (r: Response | null) => void }) {
  const bank = useMemo(() => shuffleDifferent([...exercise.items, ...(exercise.distractors ?? [])], exercise.id), [exercise]);
  const n = exercise.items.length;
  const [slots, setSlots] = useState<(string | null)[]>(() => Array<string | null>(n).fill(null));
  const drag = useRef<Drag | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const emit = (next: (string | null)[]) => {
    setSlots(next);
    const filled = next.filter((x): x is string => x !== null);
    onChange(filled.length === n ? { kind: 'order', order: filled } : null);
  };
  const place = (item: string, idx: number) => {
    const next = slots.map((x) => (x === item ? null : x));
    next[idx] = item;
    emit(next);
  };
  const tapBank = (item: string) => {
    const idx = slots.findIndex((x) => x === null);
    if (idx >= 0) place(item, idx);
  };
  const giveBack = (idx: number) => emit(slots.map((x, k) => (k === idx ? null : x)));
  const remaining = bank.filter((b) => !slots.includes(b));
  return (
    <div className="ordering">
      <p className="match-help">Arraste as peças para as posições na ordem correta, ou toque nelas. Toque em uma peça colocada para devolvê-la.{exercise.distractors?.length ? ' Algumas peças sobram: não fazem parte da resposta.' : ''}</p>
      <ol className="order-slots" aria-label="Sua sequência">
        {slots.map((cur, i) => (
          <li
            key={i}
            className={`order-slot ${over === i ? 'drop-over' : ''}`}
            onDragOver={(e) => {
              if (locked) return;
              e.preventDefault();
              setOver(i);
            }}
            onDragLeave={() => setOver(null)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(null);
              const d = drag.current;
              drag.current = null;
              if (!locked && d) place(d.item, i);
            }}
          >
            {cur ? (
              <button type="button" disabled={locked} draggable={!locked} onDragStart={(e) => startDrag(e, () => (drag.current = { item: cur, from: i }))} className="order-chip order-chip-placed" onClick={() => giveBack(i)}>
                <RichText text={cur} />
              </button>
            ) : (
              <span className="order-empty">{i + 1}</span>
            )}
          </li>
        ))}
      </ol>
      <div
        className="order-bank"
        aria-label="Itens disponíveis"
        onDragOver={(e) => !locked && e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const d = drag.current;
          drag.current = null;
          if (!locked && d && d.from !== null) giveBack(d.from);
        }}
      >
        {remaining.map((it) => (
          <button key={it} type="button" disabled={locked} draggable={!locked} onDragStart={(e) => startDrag(e, () => (drag.current = { item: it, from: null }))} className="order-chip" onClick={() => tapBank(it)}>
            <RichText text={it} />
          </button>
        ))}
      </div>
    </div>
  );
}

/** “Montar a matriz”: números do banco vão para as células da grade (arrastando ou tocando). */
function GridAnswer({ exercise, grid, rows, cols, locked, onChange }: { exercise: Extract<Exercise, { type: 'written' | 'mental' }>; grid: { tokens: string[] }; rows: number; cols: number; locked: boolean; onChange: (r: Response | null) => void }) {
  const total = rows * cols;
  const order = useMemo(() => shuffleDifferent(grid.tokens.map((_, i) => i), exercise.id), [grid, exercise.id]);
  const [cells, setCells] = useState<(number | null)[]>(() => Array<number | null>(total).fill(null));
  const drag = useRef<{ tok: number; from: number | null } | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const emit = (next: (number | null)[]) => {
    setCells(next);
    if (next.some((x) => x === null)) return onChange(null);
    const text = Array.from({ length: rows }, (_, r) => next.slice(r * cols, (r + 1) * cols).map((t) => grid.tokens[t!]).join(' ')).join('; ');
    onChange({ kind: 'text', text });
  };
  const place = (tok: number, idx: number) => {
    const next = cells.map((x) => (x === tok ? null : x));
    next[idx] = tok;
    emit(next);
  };
  const giveBack = (idx: number) => emit(cells.map((x, k) => (k === idx ? null : x)));
  const remaining = order.filter((t) => !cells.includes(t));
  return (
    <div className="grid-answer">
      <p className="match-help">Arraste os números para a matriz, ou toque no número e ele vai para a próxima casa livre. Toque numa casa preenchida para devolver o número.</p>
      <div className="matrix-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(3.2rem, 4.2rem))` }} role="group" aria-label={`Matriz ${rows} por ${cols}`}>
        {cells.map((tok, i) => (
          <div
            key={i}
            className={`matrix-cell ${over === i ? 'drop-over' : ''}`}
            onDragOver={(e) => {
              if (locked) return;
              e.preventDefault();
              setOver(i);
            }}
            onDragLeave={() => setOver(null)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(null);
              const d = drag.current;
              drag.current = null;
              if (!locked && d) place(d.tok, i);
            }}
          >
            {tok !== null ? (
              <button type="button" disabled={locked} draggable={!locked} onDragStart={(e) => startDrag(e, () => (drag.current = { tok, from: i }))} className="order-chip order-chip-placed token" aria-label={`Linha ${Math.floor(i / cols) + 1}, coluna ${(i % cols) + 1}: ${grid.tokens[tok]}. Toque para remover`} onClick={() => giveBack(i)}>
                {grid.tokens[tok]}
              </button>
            ) : (
              <span className="order-empty" aria-label={`Linha ${Math.floor(i / cols) + 1}, coluna ${(i % cols) + 1}: vazio`}>
                ·
              </span>
            )}
          </div>
        ))}
      </div>
      <div
        className="order-bank"
        aria-label="Números disponíveis"
        onDragOver={(e) => !locked && e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const d = drag.current;
          drag.current = null;
          if (!locked && d && d.from !== null) giveBack(d.from);
        }}
      >
        {remaining.map((t) => (
          <button
            key={t}
            type="button"
            disabled={locked}
            draggable={!locked}
            className="order-chip token"
            onDragStart={(e) => startDrag(e, () => (drag.current = { tok: t, from: null }))}
            onClick={() => {
              const idx = cells.findIndex((x) => x === null);
              if (idx >= 0) place(t, idx);
            }}
          >
            {grid.tokens[t]}
          </button>
        ))}
      </div>
    </div>
  );
}
