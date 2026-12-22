'use client';
import Link from 'next/link';
import { useState } from 'react';
import { curriculum } from '@/curriculum';
import { conceptLabel } from '@/curriculum/concepts';
import { useProgress } from '@/hooks/useProgress';
import { recordAnswer } from '@/engine/progression/reducers';
import { buildReviewSession, dueReviewItems, weakConcepts } from '@/engine/spaced-repetition/review';
import type { Exercise } from '@/types/curriculum';
import { playSound } from '@/utils/sounds';
import { ExerciseView } from '../exercises/ExerciseView';
import { ProgressBar } from '../progress/ProgressBar';
import { Scratchpad } from './Scratchpad';

export function ReviewSession() {
  const { state, store, hydrated } = useProgress();
  const [started, setStarted] = useState(false);
  const [current, setCurrent] = useState<Exercise | null>(null);
  const [rest, setRest] = useState<Exercise[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState({ correct: 0, wrong: 0, xp: 0 });
  const [retried, setRetried] = useState<Set<string>>(new Set());
  const [attempt, setAttempt] = useState(0);

  if (!hydrated) return <p>Carregando seu progresso…</p>;

  if (!started) {
    const due = dueReviewItems(state, curriculum, new Date());
    const weak = weakConcepts(state, 6);
    return (
      <div className="page">
        <h1>Revisão</h1>
        <p className="lead">Repetição espaçada local: erros voltam logo; acertos voltam em 1, 3, 7, 14 e 30 dias.</p>
        {state.xp === 0 && Object.keys(state.exercises).length === 0 ? (
          <div className="card">
            <p>Você ainda não respondeu nenhum exercício. Faça sua primeira lição e os exercícios aparecerão aqui no momento certo.</p>
            <Link href="/" className="btn btn-primary">
              Ir para o mapa
            </Link>
          </div>
        ) : due.length === 0 ? (
          <div className="card">
            <p>Nada para revisar agora. 🎉 Volte mais tarde ou avance no mapa.</p>
            <Link href="/" className="btn btn-primary">
              Ir para o mapa
            </Link>
          </div>
        ) : (
          <div className="card">
            <p>
              <b>{due.length}</b> exercício{due.length > 1 ? 's' : ''} para revisar. A sessão usa os mais urgentes (até 8).
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                const q = buildReviewSession(state, curriculum, new Date(), 8);
                setStarted(true);
                setCurrent(q[0] ?? null);
                setRest(q.slice(1));
                setTotal(q.length);
                setStats({ correct: 0, wrong: 0, xp: 0 });
                setRetried(new Set());
              }}
            >
              Começar revisão
            </button>
          </div>
        )}
        {weak.length > 0 && (
          <section className="card">
            <h2>Conceitos com mais dificuldade</h2>
            <ul className="weak-list">
              {weak.map((w) => (
                <li key={w.concept}>
                  <span>{conceptLabel(w.concept)}</span>
                  <ProgressBar value={w.accuracy} label={`Acerto recente em ${conceptLabel(w.concept)}`} small color="var(--red)" />
                  <small>{Math.round(w.accuracy * 100)}%</small>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    );
  }

  if (!current) {
    return (
      <div className="page complete">
        <div className="complete-badge" aria-hidden>
          ✅
        </div>
        <h1>Revisão concluída</h1>
        <dl className="stats-grid">
          <div className="stat stat-xp">
            <dt>XP</dt>
            <dd>+{stats.xp}</dd>
          </div>
          <div className="stat stat-acc">
            <dt>Acertos</dt>
            <dd>
              {stats.correct}/{stats.correct + stats.wrong}
            </dd>
          </div>
        </dl>
        <div className="complete-actions">
          <button type="button" className="btn btn-primary" onClick={() => setStarted(false)}>
            Nova revisão
          </button>
          <Link href="/" className="btn btn-secondary">
            Voltar ao mapa
          </Link>
        </div>
      </div>
    );
  }

  const ex = current;
  return (
    <div className="page review-play">
      <ProgressBar value={1 - (rest.length + 1) / (total + retried.size)} label="Progresso da revisão" />
      <ExerciseView
        key={ex.id + ':' + attempt}
        exercise={ex}
        isLast={rest.length === 0}
        retryNote="Este exercício volta ao final da revisão."
        onSubmit={(correct) => {
          const res = recordAnswer(store.getState(), ex, { correct, firstTry: !retried.has(ex.id), review: true, now: new Date() });
          store.replace(res.state);
          playSound(correct ? 'correct' : 'wrong', res.state.settings.soundEffects);
          setStats((s) => ({ correct: s.correct + (correct ? 1 : 0), wrong: s.wrong + (correct ? 0 : 1), xp: s.xp + res.xpGained }));
          if (!correct && !retried.has(ex.id)) {
            setRetried((r) => new Set(r).add(ex.id));
            setRest((q) => [...q, ex]);
          }
        }}
        onContinue={() => {
          if (rest.length === 0) playSound('lesson-complete', state.settings.soundEffects);
          setAttempt((a) => a + 1);
          setCurrent(rest[0] ?? null);
          setRest(rest.slice(1));
        }}
      />
      <Scratchpad resetKey={ex.id + ':' + attempt} />
    </div>
  );
}
