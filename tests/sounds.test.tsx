import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { existsSync } from 'node:fs';
import { fireEvent, render, screen } from '@testing-library/react';
import { playSound, type SoundName } from '@/utils/sounds';
import { LessonPlayer } from '@/components/lessons/LessonPlayer';
import { SettingsPanel } from '@/components/layout/SettingsPanel';
import { updateSettings } from '@/engine/progression/reducers';
import { migrate } from '@/storage/migrations';
import { progressStore } from '@/storage/progress-store';
import { curriculum } from '@/curriculum';

let played: string[] = [];
class FakeAudio {
  constructor(private src: string) {}
  play() {
    played.push(this.src);
    return Promise.resolve();
  }
  pause() {}
}

beforeEach(() => {
  played = [];
  vi.stubGlobal('Audio', FakeAudio);
  window.localStorage.clear();
  progressStore.reset();
  progressStore.hydrate();
});
afterEach(() => vi.unstubAllGlobals());

/** Avança pelas explicações e responde o exercício de escolha atual, certo ou errado. */
function answer(right: boolean) {
  while (screen.queryByRole('button', { name: /Entendi, continuar/ })) fireEvent.click(screen.getByRole('button', { name: /Entendi, continuar/ }));
  const step = curriculum.lessonsById.get('ta-forward-1')!.steps[progressStore.getState().session!.queue[0]!]!;
  if (step.kind !== 'exercise' || !('choices' in step.exercise)) throw new Error('esperado exercício de escolha');
  const ex = step.exercise;
  fireEvent.click(screen.getAllByRole('radio')[ex.choices.findIndex((c) => (c.id === ex.correct) === right)]!);
  fireEvent.click(screen.getByRole('button', { name: 'Verificar' }));
}

// No CI (GitHub Pages) NEXT_PUBLIC_BASE_PATH aponta para /<repositório>; o teste não deve depender dele.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

describe('efeitos sonoros', () => {
  it('todo som usado existe em public/sounds', () => {
    const names: SoundName[] = ['start-lesson', 'correct', 'wrong', 'lesson-complete'];
    for (const n of names) expect(existsSync(`public/sounds/${n}.wav`), n).toBe(true);
  });
  it('não toca quando desligado e ignora autoplay bloqueado', () => {
    playSound('correct', false);
    expect(played).toEqual([]);
    vi.stubGlobal('Audio', class {
      play() {
        return Promise.reject(new Error('NotAllowedError'));
      }
      pause() {}
    });
    expect(() => playSound('correct', true)).not.toThrow();
  });
  it.each([
    [true, 'correct'],
    [false, 'wrong'],
  ])('lição: toca ao começar e ao responder (certo=%s → %s)', (right, name) => {
    render(<LessonPlayer lessonId="ta-forward-1" />);
    expect(played).toEqual([`${BASE}/sounds/start-lesson.wav`]);
    answer(right);
    expect(played.at(-1)).toBe(`${BASE}/sounds/${name}.wav`);
  });
  it('lição: nada toca com o ajuste desligado', () => {
    progressStore.update((s) => updateSettings(s, { soundEffects: false }));
    render(<LessonPlayer lessonId="ta-forward-1" />);
    answer(true);
    expect(played).toEqual([]);
  });
  it('ajuste vem ligado, sobrevive à migração da v1 e pode ser desligado', () => {
    expect(migrate({ version: 1, xp: 5, settings: { largeText: true } }).settings).toMatchObject({ soundEffects: true, largeText: true });
    expect(migrate({ version: 2, settings: { soundEffects: false } }).settings.soundEffects).toBe(false);
    render(<SettingsPanel />);
    fireEvent.click(screen.getByRole('checkbox', { name: /Efeitos sonoros/ }));
    expect(progressStore.getState().settings.soundEffects).toBe(false);
  });
});
