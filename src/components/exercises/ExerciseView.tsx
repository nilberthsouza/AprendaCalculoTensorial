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
        {EXERCISE_TYPE_LABEL[exercise.type]} · nível {exercise.difficulty}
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
      <p className="match-help">Toque em um item da esquerda e depois no item correspondente da direita.</p>
      <div className="match-cols">
        <ul className="match-col" aria-label="Coluna esquerda">
          {exercise.pairs.map((p) => (
            <li key={p.left}>
              <button type="button" disabled={locked} aria-pressed={activeLeft === p.left} className={`match-item ${activeLeft === p.left ? 'match-active' : ''} ${pairs[p.left] ? `match-paired pair-${colorOf(p.left)}` : ''}`} onClick={() => clickLeft(p.left)}>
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
                <button type="button" disabled={locked} className={`match-item ${used ? `match-paired pair-${colorOf(used)}` : ''}`} onClick={() => clickRight(rt)}>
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

function OrderAnswer({ exercise, locked, onChange }: { exercise: Extract<Exercise, { type: 'ordering' }>; locked: boolean; onChange: (r: Response | null) => void }) {
  const bank = useMemo(() => shuffleDifferent(exercise.items, exercise.id), [exercise]);
  const [order, setOrder] = useState<string[]>([]);
  const update = (o: string[]) => {
    setOrder(o);
    onChange({ kind: 'order', order: o });
  };
  const remaining = bank.filter((b) => !order.includes(b));
  return (
    <div className="ordering">
      <p className="match-help">Toque nos itens na ordem correta. Toque em um item colocado para devolvê-lo.</p>
      <ol className="order-slots" aria-label="Sua sequência">
        {exercise.items.map((_, i) => (
          <li key={i} className="order-slot">
            {order[i] ? (
              <button type="button" disabled={locked} className="order-chip order-chip-placed" onClick={() => update(order.filter((_, k) => k !== i))}>
                <RichText text={order[i]!} />
              </button>
            ) : (
              <span className="order-empty">{i + 1}</span>
            )}
          </li>
        ))}
      </ol>
      <div className="order-bank" aria-label="Itens disponíveis">
        {remaining.map((it) => (
          <button key={it} type="button" disabled={locked} className="order-chip" onClick={() => update([...order, it])}>
            <RichText text={it} />
          </button>
        ))}
      </div>
    </div>
  );
}
