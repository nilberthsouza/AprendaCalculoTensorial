import type { ExerciseStep, Track } from '@/types/curriculum';

/**
 * Acrescenta exercícios interativos (montar frase/matriz, associar, reconhecer) ao fim de lições já
 * existentes, sem tocar nos arquivos de conteúdo. Falha alto se um id de lição não existir.
 */
export function withInteractive(tracks: Track[], extras: Record<string, ExerciseStep[]>): Track[] {
  const used = new Set<string>();
  // Para o exercício novo escolhemos, entre os conceitos da lição, um que (1) já tenha esse formato de
  // exercício e, senão, (2) seja usado em menos unidades: assim o critério de domínio (nº de formatos)
  // de conceitos compartilhados com outras unidades quase não muda.
  const unitsPerConcept = new Map<string, Set<string>>();
  const typesPerConcept = new Map<string, Set<string>>();
  for (const t of tracks)
    for (const u of t.units)
      for (const l of u.lessons)
        for (const x of l.steps)
          if (x.kind === 'exercise')
            for (const c of x.exercise.concepts) {
              unitsPerConcept.set(c, (unitsPerConcept.get(c) ?? new Set()).add(u.id));
              typesPerConcept.set(c, (typesPerConcept.get(c) ?? new Set()).add(x.exercise.type));
            }
  const nUnits = (c: string) => unitsPerConcept.get(c)?.size ?? 0;
  const pick = (own: string[], type: string): string[] => {
    if (!own.length) return [];
    const withType = own.filter((c) => typesPerConcept.get(c)?.has(type));
    const pool = withType.length ? withType : own;
    return [pool.reduce((best, c) => (nUnits(c) < nUnits(best) ? c : best))];
  };
  const out = tracks.map((t) => ({
    ...t,
    units: t.units.map((u) => ({
      ...u,
      lessons: u.lessons.map((l) => {
        const add = extras[l.id];
        if (!add) return l;
        used.add(l.id);
        // Conceitos vazios = herda os da própria lição (assim o domínio/revisão espaçada continua coerente).
        const own = [...new Set(l.steps.flatMap((x) => (x.kind === 'exercise' ? x.exercise.concepts : [])))];
        const filled = add.map((x) => (x.kind === 'exercise' && !x.exercise.concepts.length ? { ...x, exercise: { ...x.exercise, concepts: pick(own, x.exercise.type) } } : x));
        return { ...l, steps: [...l.steps, ...filled] };
      }),
    })),
  }));
  const missing = Object.keys(extras).filter((k) => !used.has(k));
  if (missing.length) throw new Error(`Exercícios interativos para lições inexistentes: ${missing.join(', ')}`);
  return out;
}
