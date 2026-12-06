'use client';
import { curriculum } from '@/curriculum';
import { conceptLabel } from '@/curriculum/concepts';
import { useProgress } from '@/hooks/useProgress';
import { conceptAccuracy, } from '@/engine/progression/mastery';
import { isConceptMastered } from '@/engine/progression/mastery';
import { levelProgress } from '@/engine/progression/xp';
import { liveStreak } from '@/engine/progression/streak';
import { unitStatus, unitProgress, UNIT_STATUS_LABEL } from '@/engine/progression/status';
import { localDate } from '@/utils/dates';
import { ProgressBar } from './ProgressBar';

export function ProgressDashboard() {
  const { state } = useProgress();
  const lp = levelProgress(state.xp);
  const today = new Date();
  const streak = liveStreak(state.streak, localDate(today));
  const exs = Object.values(state.exercises);
  const attempts = exs.reduce((s, e) => s + e.attempts, 0);
  const correct = exs.reduce((s, e) => s + e.correct, 0);
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (13 - i));
    const key = localDate(d);
    return { key, xp: state.daily[key]?.xp ?? 0 };
  });
  const maxXp = Math.max(10, ...days.map((d) => d.xp));
  const concepts = Object.keys(state.concepts).sort();

  return (
    <div className="page">
      <h1>Seu progresso</h1>
      <dl className="stats-grid">
        <div className="stat stat-xp"><dt>XP total</dt><dd>{state.xp}</dd></div>
        <div className="stat stat-level"><dt>Nível</dt><dd>{lp.level}</dd><small>{lp.into}/{lp.needed} XP para o próximo</small></div>
        <div className="stat stat-streak"><dt>Sequência atual</dt><dd>{streak}</dd><small>recorde: {state.streak.longest}</small></div>
        <div className="stat stat-acc"><dt>Taxa de acerto</dt><dd>{attempts ? Math.round((correct / attempts) * 100) : 0}%</dd><small>{correct} de {attempts} respostas</small></div>
      </dl>

      <section className="card" aria-labelledby="h-days">
        <h2 id="h-days">XP nos últimos 14 dias</h2>
        <div className="bars" role="img" aria-label={`XP por dia: ${days.map((d) => `${d.key}: ${d.xp}`).join('; ')}`}>
          {days.map((d) => (
            <div key={d.key} className="bar-col" title={`${d.key}: ${d.xp} XP`}>
              <div className="bar" style={{ height: `${Math.max(4, (d.xp / maxXp) * 100)}%` }} />
              <small>{d.key.slice(8)}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="card" aria-labelledby="h-units">
        <h2 id="h-units">Unidades</h2>
        <ul className="unit-table">
          {curriculum.units.filter((u) => u.lessons.length > 0).map((u) => (
            <li key={u.id}>
              <span>{u.title}</span>
              <span className={`status status-${unitStatus(state, u, curriculum)}`}>{UNIT_STATUS_LABEL[unitStatus(state, u, curriculum)]}</span>
              <ProgressBar value={unitProgress(state, u)} label={`Progresso em ${u.title}`} small />
            </li>
          ))}
        </ul>
        <p className="panel-note">“Concluída” = todas as lições feitas. “Dominada” = acertos consistentes em formatos diferentes (≥ 80% recentes, ≥ 3 formatos).</p>
      </section>

      <section className="card" aria-labelledby="h-concepts">
        <h2 id="h-concepts">Conceitos</h2>
        {concepts.length === 0 ? (
          <p>Responda alguns exercícios para ver seu desempenho por conceito.</p>
        ) : (
          <ul className="unit-table">
            {concepts.map((c) => {
              const acc = conceptAccuracy(state, c);
              const mastered = isConceptMastered(state, c, curriculum);
              return (
                <li key={c}>
                  <span>{conceptLabel(c)}</span>
                  <span className={`status ${mastered ? 'status-mastered' : 'status-in-progress'}`}>{mastered ? 'Dominado' : 'Praticando'}</span>
                  <ProgressBar value={acc ?? 0} label={`Acerto recente em ${conceptLabel(c)}`} small color={mastered ? 'var(--gold)' : 'var(--blue)'} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
