'use client';
import Link from 'next/link';
import { useState } from 'react';
import { curriculum } from '@/curriculum';
import { useProgress } from '@/hooks/useProgress';
import { dueReviewItems } from '@/engine/spaced-repetition/review';
import { completedLessonCount, lessonStatus, nextLesson, unitProgress, unitStatus, UNIT_STATUS_LABEL, type UnitStatus } from '@/engine/progression/status';
import { COURSES } from '@/curriculum/courses';
import { courseOfTrack } from '@/engine/progression/curriculum-index';
import type { CourseId, Track, Unit } from '@/types/curriculum';
import { ProgressBar } from '../progress/ProgressBar';

const ICON: Record<UnitStatus, string> = { locked: '🔒', available: '★', 'in-progress': '▶', completed: '✓', mastered: '👑' };

export function LearningMap({ course = 'tensor' }: { course?: CourseId }) {
  const info = COURSES[course];
  const { state, hydrated } = useProgress();
  const next = nextLesson(state, curriculum, course);
  const due = hydrated ? dueReviewItems(state, curriculum, new Date()).length : 0;
  const [open, setOpen] = useState<string | null>(null);
  const openId = open ?? next?.unit.id ?? null;
  const anyDone = curriculum.units.some((u) => curriculum.courseOfUnit.get(u.id) === course && u.lessons.some((l) => state.lessons[l.id]));

  return (
    <div className="map">
      <section className="hero" aria-labelledby="hero-t">
        <div>
          <h1 id="hero-t">{info.headline}</h1>
          <p>{info.tagline}</p>
        </div>
        <div className="hero-actions">
          {next ? (
            <Link href={`/lesson/${next.lessonId}`} className="btn btn-primary">
              {state.session?.lessonId === next.lessonId ? 'Continuar de onde parou' : !anyDone ? 'Começar' : 'Próxima lição'}
            </Link>
          ) : (
            <span className="pill">Todo o conteúdo deste curso foi concluído 🎉</span>
          )}
          {due > 0 && (
            <Link href="/review/" className="btn btn-secondary">
              Revisar ({due})
            </Link>
          )}
        </div>
      </section>

      {curriculum.tracks.filter((t) => courseOfTrack(t) === course).map((track) => (
        <TrackSection key={track.id} track={track} openId={openId} setOpen={setOpen} />
      ))}
    </div>
  );
}

function TrackSection({ track, openId, setOpen }: { track: Track; openId: string | null; setOpen: (id: string | null) => void }) {
  const { state } = useProgress();
  const hasContent = track.units.some((u) => u.lessons.length > 0);
  const done = track.units.filter((u) => ['completed', 'mastered'].includes(unitStatus(state, u, curriculum))).length;
  return (
    <section className={`track ${hasContent ? '' : 'track-planned'}`} aria-labelledby={`track-${track.id}`} style={{ ['--track' as string]: track.color }}>
      <header className="track-head">
        <span className="track-num" aria-hidden>
          {track.number}
        </span>
        <div>
          <h2 id={`track-${track.id}`}>
            Trilha {track.number} — {track.title}
          </h2>
          <p className="track-sub">
            {hasContent ? `${done} de ${track.units.length} unidades concluídas` : `Em breve · Milestone ${track.units[0]?.plannedMilestone ?? '?'}`}
          </p>
        </div>
      </header>
      <ol className="path">
        {track.units.map((u, i) => (
          <UnitNode key={u.id} unit={u} index={i} open={openId === u.id} onToggle={() => setOpen(openId === u.id ? '' : u.id)} />
        ))}
      </ol>
    </section>
  );
}

function UnitNode({ unit, index, open, onToggle }: { unit: Unit; index: number; open: boolean; onToggle: () => void }) {
  const { state } = useProgress();
  const st = unitStatus(state, unit, curriculum);
  const planned = unit.lessons.length === 0;
  const prog = unitProgress(state, unit);
  const offset = [0, 38, 58, 38, 0, -38, -58, -38][index % 8]!;
  return (
    <li className="path-item" style={{ ['--off' as string]: `${offset}px` }}>
      <button
        type="button"
        className={`node node-${st} ${planned ? 'node-planned' : ''}`}
        aria-expanded={open}
        aria-controls={`panel-${unit.id}`}
        onClick={onToggle}
        aria-label={`${unit.title}. Estado: ${planned ? 'em breve' : UNIT_STATUS_LABEL[st]}`}
      >
        <span aria-hidden>{ICON[st]}</span>
      </button>
      <div className="node-title">
        <span className="node-name">{unit.title}</span>
        <span className={`status status-${st}`}>{planned ? 'Em breve' : UNIT_STATUS_LABEL[st]}</span>
      </div>
      {open && (
        <div id={`panel-${unit.id}`} className="panel">
          <p>{unit.summary}</p>
          {planned ? (
            <p className="panel-note">Esta unidade será entregue no Milestone {unit.plannedMilestone}. Você já pode ver onde ela fica no caminho.</p>
          ) : (
            <>
              <ProgressBar value={prog} label={`Progresso em ${unit.title}`} small />
              <p className="panel-note">
                {completedLessonCount(state, unit)} de {unit.lessons.length} lições concluídas
                {st === 'completed' && ' · conclua exercícios variados na Revisão para dominar'}
              </p>
              {unit.objectives.length > 0 && (
                <ul className="objectives">
                  {unit.objectives.map((o) => (
                    <li key={o}>{o}</li>
                  ))}
                </ul>
              )}
              <ul className="lesson-list">
                {unit.lessons.map((l) => {
                  const ls = lessonStatus(state, unit, l.id, curriculum);
                  return (
                    <li key={l.id}>
                      {ls === 'locked' ? (
                        <span className="lesson-link lesson-locked">🔒 {l.title}</span>
                      ) : (
                        <Link className="lesson-link" href={`/lesson/${l.id}`}>
                          <span>{ls === 'completed' ? '✓' : ls === 'in-progress' ? '▶' : '★'}</span> {l.title}
                          <small>{ls === 'completed' ? 'Refazer' : ls === 'in-progress' ? 'Continuar' : 'Começar'}</small>
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
              {st === 'locked' && <p className="panel-note">Conclua a unidade anterior para liberar esta.</p>}
            </>
          )}
        </div>
      )}
    </li>
  );
}
