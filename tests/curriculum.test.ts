import { describe, expect, it } from 'vitest';
import { tracks, curriculum } from '@/curriculum';
import { validateCurriculum } from '@/engine/exercise-engine/validate';
import { EXERCISE_TYPE_LABEL, type ExerciseType } from '@/types/curriculum';

describe('currículo', () => {
  it('é estruturalmente válido', () => {
    expect(validateCurriculum(tracks)).toEqual([]);
  });

  it('preserva a ordem oficial: Trilha 1 com 13 tópicos e trilhas 2–20 em sequência', () => {
    expect(tracks.map((t) => t.number)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(tracks[0]!.units.map((u) => u.title)).toEqual([
      'Matriz forward',
      'Matriz backward',
      'Troca de base',
      'Covetores',
      'Linear maps',
      'Tensor métrico',
      'Forma bilinear',
      'Mapas lineares como pares vetor-covetor (puro e impuro)',
      'Produto tensorial',
      'Kronecker product',
      'Tensor product spaces',
      'Raising and lowering indexes',
      'Flat operators',
    ]);
    expect(curriculum.units.at(-1)!.id).toBe('ricci-properties');
  });

  it('cada unidade da trilha 1 tem lições e todos os 10 tipos de exercício aparecem na trilha', () => {
    const used = new Set<ExerciseType>();
    for (const u of tracks[0]!.units) {
      expect(u.lessons.length).toBeGreaterThan(0);
      for (const l of u.lessons) for (const s of l.steps) if (s.kind === 'exercise') used.add(s.exercise.type);
    }
    expect([...used].sort()).toEqual(Object.keys(EXERCISE_TYPE_LABEL).sort());
  });

  it('cada unidade da trilha 1 usa pelo menos 5 tipos de exercício diferentes (formatos não concentrados)', () => {
    for (const u of tracks[0]!.units) {
      const types = new Set<string>();
      for (const l of u.lessons) for (const s of l.steps) if (s.kind === 'exercise') types.add(s.exercise.type);
      expect(types.size, u.id).toBeGreaterThanOrEqual(5);
    }
  });

  it('usa a notação de vetores com seta (\\vec) e nunca a barra', () => {
    const json = JSON.stringify(tracks[0]);
    expect(json).not.toMatch(/\\\\mathbf\{v\}/);
    expect(json).toContain('\\\\vec{v}');
    expect(json).toContain('\\\\tilde{\\\\vec{e}}');
  });
});
