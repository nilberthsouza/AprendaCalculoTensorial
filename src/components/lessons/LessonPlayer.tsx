'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { curriculum } from '@/curriculum';
import { useProgress } from '@/hooks/useProgress';
import { useSettingsEffect } from '@/hooks/useSettingsEffect';
import { useCourseTheme } from '@/hooks/useCourseTheme';
import { COURSES } from '@/curriculum/courses';
import { abandonSession, advanceLearnStep, completeLesson, startSession, submitSessionAnswer, type LessonSummary } from '@/engine/progression/reducers';
import { lessonStatus } from '@/engine/progression/status';
import { levelProgress } from '@/engine/progression/xp';
import { liveStreak } from '@/engine/progression/streak';
import { localDate } from '@/utils/dates';
import { playSound } from '@/utils/sounds';
import type { CourseId } from '@/types/curriculum';
import { ExerciseView } from '../exercises/ExerciseView';
import { ProgressBar } from '../progress/ProgressBar';
import { LearnCard } from './LearnCard';
import { Scratchpad } from './Scratchpad';

export function LessonPlayer({ lessonId }: { lessonId: string }) {
  const { state, store, hydrated } = useProgress();
  useSettingsEffect(state.settings);
  const lesson = curriculum.lessonsById.get(lessonId);
  const unit = curriculum.unitOfLesson.get(lessonId);
  const course = (unit && curriculum.courseOfUnit.get(unit.id)) || 'tensor';
  const mapHref = COURSES[course].href;
  useCourseTheme(course);
  const [cursor, setCursor] = useState<number | null>(null);
  const [summary, setSummary] = useState<LessonSummary | null>(null);
  const [lastXp, setLastXp] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const started = useRef(false);

  const status = lesson && unit ? lessonStatus(state, unit, lessonId, curriculum) : 'locked';

  // Inicia ou retoma a sessão assim que o progresso for carregado.
  useEffect(() => {
    if (!hydrated || !lesson || started.current) return;
    if (status === 'locked') return;
    started.current = true;
    const resumed = store.getState().session?.lessonId === lessonId && store.getState().session!.queue.length > 0;
    if (!resumed && store.getState().session && store.getState().session!.lessonId !== lessonId) {
      store.update(abandonSession); // sessão de outra lição é substituída (as respostas já ficaram registradas)
    }
    store.update((s) => startSession(s, lesson, new Date()));
    playSound('start-lesson', store.getState().settings.soundEffects);
    setCursor(store.getState().session?.queue[0] ?? null);
  }, [hydrated, lesson, lessonId, status, store]);

  if (!lesson || !unit) return <Centered title="Lição não encontrada" />;
  if (!hydrated) return <Centered title="Carregando seu progresso…" />;
  if (status === 'locked') {
    return (
      <Centered title="Lição bloqueada">
        <p>Conclua as lições anteriores para liberar esta.</p>
        <Link className="btn btn-primary" href={mapHref}>
          Voltar ao mapa
        </Link>
      </Centered>
    );
  }
  if (summary) return <Complete summary={summary} lessonTitle={lesson.title} course={course} />;

  const sess = state.session;
  const remainingUnique = sess ? new Set(sess.queue).size : lesson.steps.length;
  const progress = 1 - remainingUnique / lesson.steps.length;
  const step = cursor !== null ? lesson.steps[cursor] : undefined;

  const goNext = () => {
    const q = store.getState().session?.queue ?? [];
    if (q.length === 0) {
      const done = completeLesson(store.getState(), new Date());
      if (done) {
        store.replace(done.state);
        setSummary(done.summary);
        playSound('lesson-complete', done.state.settings.soundEffects);
      }
      return;
    }
    setCursor(q[0]!);
    setLastXp(null);
    setAttempt((a) => a + 1);
  };

  return (
    <div className="lesson-shell">
      <header className="lesson-top">
        <Link href={mapHref} className="icon-btn" aria-label="Sair da lição (o progresso é salvo)">
          ✕
        </Link>
        <ProgressBar value={progress} label="Progresso da lição" />
        <span className="xp-pill" aria-label={`${state.session?.xpEarned ?? 0} XP nesta lição`}>
          +{state.session?.xpEarned ?? 0} XP
        </span>
      </header>
      <main id="main" className="lesson-main">
        <p className="crumbs">
          {unit.title} · {lesson.title}
        </p>
        {step?.kind === 'learn' && (
          <LearnCard
            key={step.id + attempt}
            step={step}
            onContinue={() => {
              store.update(advanceLearnStep);
              goNext();
            }}
          />
        )}
        {step?.kind === 'exercise' && (
          <>
            <ExerciseView
              key={step.exercise.id + ':' + attempt}
              exercise={step.exercise}
              isLast={(sess?.queue.length ?? 0) === 0}
              onSubmit={(correct) => {
                const res = submitSessionAnswer(store.getState(), step.exercise, correct, new Date());
                store.replace(res.state);
                setLastXp(res.xpGained);
                playSound(correct ? 'correct' : 'wrong', res.state.settings.soundEffects);
              }}
              onContinue={goNext}
            />
            <Scratchpad resetKey={step.exercise.id + ':' + attempt} />
            {lastXp ? (
              <p className="xp-toast" aria-hidden>
                +{lastXp} XP
              </p>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}

function Centered({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <main id="main" className="centered">
      <h1>{title}</h1>
      {children}
    </main>
  );
}

function Complete({ summary, lessonTitle, course }: { summary: LessonSummary; lessonTitle: string; course: CourseId }) {
  const { state } = useProgress();
  const lp = levelProgress(state.xp);
  const streak = liveStreak(state.streak, localDate(new Date()));
  const pct = Math.round(summary.accuracy * 100);
  const next = (() => {
    for (const u of curriculum.units) for (const l of u.lessons) if (curriculum.courseOfUnit.get(u.id) === course && !state.lessons[l.id] && lessonStatus(state, u, l.id, curriculum) === 'available') return l.id;
    return null;
  })();
  return (
    <main id="main" className="complete">
      <div className="complete-badge" aria-hidden>
        🎉
      </div>
      <h1>Lição concluída!</h1>
      <p className="complete-sub">{lessonTitle}</p>
      <dl className="stats-grid">
        <div className="stat stat-xp">
          <dt>XP ganho</dt>
          <dd>+{summary.totalXp}</dd>
          <small>{summary.xpFromAnswers} das respostas + {summary.bonusXp} de bônus</small>
        </div>
        <div className="stat stat-acc">
          <dt>Acertos de primeira</dt>
          <dd>{pct}%</dd>
          <small>
            {summary.firstTryCorrect} de {summary.answered}
          </small>
        </div>
        <div className="stat stat-streak">
          <dt>Sequência</dt>
          <dd>
            {streak} {streak === 1 ? 'dia' : 'dias'}
          </dd>
        </div>
      </dl>
      <div className="level-line">
        <span>Nível {lp.level}</span>
        <ProgressBar value={lp.fraction} label="Progresso até o próximo nível" color="var(--purple)" />
        <small>
          {lp.into}/{lp.needed} XP
        </small>
      </div>
      <p className="complete-note">Concluir uma lição não é dominar o conteúdo: erros voltam na Revisão até você acertar em vários formatos.</p>
      <div className="complete-actions">
        {next && (
          <Link href={`/lesson/${next}`} className="btn btn-primary">
            Próxima lição
          </Link>
        )}
        <Link href={COURSES[course].href} className="btn btn-secondary">
          Voltar ao mapa
        </Link>
      </div>
    </main>
  );
}
