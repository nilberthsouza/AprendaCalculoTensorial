import type { Exercise, Lesson, Track } from '@/types/curriculum';
import { parseNumber as parseNum } from './parse';

/** Valida a estrutura de um exercício declarativo. Retorna lista de problemas (vazia = OK). */
export function validateExercise(ex: Exercise): string[] {
  const errs: string[] = [];
  const at = `[${ex.id}]`;
  if (!ex.id) errs.push('exercício sem id');
  if (!ex.prompt.trim()) errs.push(`${at} enunciado vazio`);
  if (!ex.explanation.trim()) errs.push(`${at} explicação vazia`);
  if (!ex.concepts.length) errs.push(`${at} sem conceitos associados`);
  if (ex.difficulty < 1 || ex.difficulty > 7) errs.push(`${at} dificuldade fora de 1..7`);
  switch (ex.type) {
    case 'written':
    case 'mental': {
      const a = ex.answer;
      if (a.kind === 'vector' && !a.value.length) errs.push(`${at} vetor resposta vazio`);
      if (a.kind === 'matrix' && (!a.value.length || a.value.some((r) => r.length !== a.value[0]!.length))) errs.push(`${at} matriz resposta inválida`);
      if (a.kind === 'text' && !a.accepted.length) errs.push(`${at} sem respostas aceitas`);
      if (ex.grid) {
        if (a.kind !== 'matrix') errs.push(`${at} grade exige resposta do tipo matriz`);
        else {
          const need = a.value.flat().map((x) => String(x));
          const bank = [...ex.grid.tokens];
          for (const n of need) {
            const i = bank.findIndex((t) => parseNum(t) === parseNum(n));
            if (i < 0) errs.push(`${at} banco da grade não contém o número ${n}`);
            else bank.splice(i, 1);
          }
          if (bank.some((t) => parseNum(t) === null)) errs.push(`${at} peça da grade não numérica`);
        }
      }
      break;
    }
    case 'match':
      if (ex.pairs.length < 2) errs.push(`${at} associação precisa de ≥ 2 pares`);
      if (new Set(ex.pairs.map((p) => p.left)).size !== ex.pairs.length) errs.push(`${at} itens à esquerda repetidos`);
      if (new Set(ex.pairs.map((p) => p.right)).size !== ex.pairs.length) errs.push(`${at} itens à direita repetidos`);
      break;
    case 'ordering':
      if (ex.items.length < 2) errs.push(`${at} ordenação precisa de ≥ 2 itens`);
      if (new Set(ex.items).size !== ex.items.length) errs.push(`${at} itens repetidos`);
      if (ex.distractors) {
        const all = [...ex.items, ...ex.distractors];
        if (new Set(all).size !== all.length) errs.push(`${at} distrator repetido ou igual a um item`);
      }
      break;
    default: {
      const ids = ex.choices.map((c) => c.id);
      if (ex.choices.length < 2) errs.push(`${at} menos de 2 alternativas`);
      if (new Set(ids).size !== ids.length) errs.push(`${at} ids de alternativa repetidos`);
      if (!ids.includes(ex.correct)) errs.push(`${at} resposta correta "${ex.correct}" não está nas alternativas`);
      if (new Set(ex.choices.map((c) => c.label)).size !== ex.choices.length) errs.push(`${at} alternativas com rótulo repetido`);
    }
  }
  return errs;
}

export function validateLesson(lesson: Lesson): string[] {
  const errs: string[] = [];
  if (!lesson.steps.length) errs.push(`[${lesson.id}] lição sem passos`);
  const ids = new Set<string>();
  let exercises = 0;
  for (const s of lesson.steps) {
    if (s.kind === 'exercise') {
      exercises++;
      if (ids.has(s.exercise.id)) errs.push(`[${lesson.id}] id de exercício duplicado: ${s.exercise.id}`);
      ids.add(s.exercise.id);
      errs.push(...validateExercise(s.exercise));
    } else {
      if (ids.has(s.id)) errs.push(`[${lesson.id}] id de passo duplicado: ${s.id}`);
      ids.add(s.id);
      if (!s.body.trim()) errs.push(`[${s.id}] passo de explicação vazio`);
    }
  }
  if (exercises === 0) errs.push(`[${lesson.id}] lição sem exercícios`);
  return errs;
}

/** Valida todo o currículo: ids únicos globalmente, pré-requisitos existentes, lições válidas. */
export function validateCurriculum(tracks: Track[]): string[] {
  const errs: string[] = [];
  const unitIds = new Set<string>();
  const lessonIds = new Set<string>();
  const exerciseIds = new Set<string>();
  for (const t of tracks)
    for (const u of t.units) {
      if (unitIds.has(u.id)) errs.push(`unidade duplicada: ${u.id}`);
      unitIds.add(u.id);
    }
  for (const t of tracks)
    for (const u of t.units) {
      for (const p of u.prerequisites) if (!unitIds.has(p)) errs.push(`[${u.id}] pré-requisito inexistente: ${p}`);
      for (const l of u.lessons) {
        if (lessonIds.has(l.id)) errs.push(`lição duplicada: ${l.id}`);
        lessonIds.add(l.id);
        errs.push(...validateLesson(l));
        for (const s of l.steps)
          if (s.kind === 'exercise') {
            if (exerciseIds.has(s.exercise.id)) errs.push(`exercício duplicado globalmente: ${s.exercise.id}`);
            exerciseIds.add(s.exercise.id);
          }
      }
    }
  return errs;
}
