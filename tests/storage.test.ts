import { describe, expect, it, vi } from 'vitest';
import { emptyState, migrate } from '@/storage/migrations';
import { MemoryAdapter, LocalStorageAdapter } from '@/storage/local-storage/adapter';
import { ProgressRepository, STORAGE_KEY } from '@/storage/progress-repository';
import { createProgressStore } from '@/storage/progress-store';
import { recordAnswer } from '@/engine/progression/reducers';
import { curriculum } from '@/curriculum';
import { SCHEMA_VERSION } from '@/types/progress';

const NOW = new Date(2026, 0, 10);

describe('persistência', () => {
  it('salva e recupera o estado (round-trip)', () => {
    const repo = new ProgressRepository(new MemoryAdapter());
    const ex = [...curriculum.exercisesById.values()][0]!.exercise;
    const s = recordAnswer(emptyState(), ex, { correct: true, firstTry: true, now: NOW }).state;
    expect(repo.save(s)).toBe(true);
    expect(repo.load()).toEqual(s);
  });
  it('tolera ausência, JSON quebrado e tipos errados', () => {
    const a = new MemoryAdapter();
    const repo = new ProgressRepository(a);
    expect(repo.load()).toEqual(emptyState());
    a.set(STORAGE_KEY, '{not json');
    expect(repo.load()).toEqual(emptyState());
    a.set(STORAGE_KEY, JSON.stringify({ version: 1, xp: 'muito', streak: 5, lessons: [], exercises: { x: 7, y: { dueAt: 'ontem' } }, settings: { largeText: 'sim' } }));
    const s = repo.load();
    expect(s.xp).toBe(0);
    expect(s.streak.current).toBe(0);
    expect(s.exercises).toEqual({});
    expect(s.settings.largeText).toBe(false);
  });
  it('descarta valores inválidos mas preserva os válidos', () => {
    const s = migrate({ version: 1, xp: 120.7, streak: { current: 3, longest: 1, lastStudyDate: '2026-01-10' }, lessons: { a: { completedAt: NOW.toISOString(), timesCompleted: 2, bestAccuracy: 3 }, b: { completedAt: 'x' } }, settings: { highContrast: true } });
    expect(s.xp).toBe(120);
    expect(s.streak).toEqual({ current: 3, longest: 3, lastStudyDate: '2026-01-10' });
    expect(Object.keys(s.lessons)).toEqual(['a']);
    expect(s.lessons.a!.bestAccuracy).toBe(1);
    expect(s.settings.highContrast).toBe(true);
  });
  it('migra versões antigas (sem version) e aceita versões futuras sem quebrar', () => {
    const old = migrate({ xp: 50 });
    expect(old.version).toBe(SCHEMA_VERSION);
    expect(old.xp).toBe(50);
    expect(migrate({ version: 99, xp: 7 }).xp).toBe(7);
    expect(migrate(null)).toEqual(emptyState());
    expect(migrate('lixo')).toEqual(emptyState());
    expect(migrate([1, 2])).toEqual(emptyState());
  });
  it('apagar progresso limpa o armazenamento', () => {
    const a = new MemoryAdapter();
    const store = createProgressStore(a);
    store.update((s) => ({ ...s, xp: 99 }));
    expect(a.get(STORAGE_KEY)).toContain('"xp":99');
    store.reset();
    expect(a.get(STORAGE_KEY)).toBeNull();
    expect(store.getState()).toEqual(emptyState());
  });
  it('store notifica assinantes e hidrata do armazenamento', () => {
    const a = new MemoryAdapter();
    new ProgressRepository(a).save({ ...emptyState(), xp: 42 });
    const store = createProgressStore(a);
    const fn = vi.fn();
    const off = store.subscribe(fn);
    expect(store.isHydrated()).toBe(false);
    store.hydrate();
    expect(store.getState().xp).toBe(42);
    expect(store.isHydrated()).toBe(true);
    expect(fn).toHaveBeenCalled();
    off();
  });
  it('exporta e importa backup; rejeita importação inválida', () => {
    const repo = new ProgressRepository(new MemoryAdapter());
    const s = { ...emptyState(), xp: 77 };
    expect(repo.importJson(repo.exportJson(s))!.xp).toBe(77);
    expect(repo.importJson('nope')).toBeNull();
    expect(repo.importJson('5')).toBeNull();
  });
  it('LocalStorageAdapter funciona com window.localStorage e cai para memória quando setItem falha', () => {
    const ad = new LocalStorageAdapter();
    ad.set('k', 'v');
    expect(window.localStorage.getItem('k')).toBe('v');
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(ad.set('k2', 'v2')).toBe(false);
    expect(ad.get('k2')).toBe('v2');
    spy.mockRestore();
  });
});
