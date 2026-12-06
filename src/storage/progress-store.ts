import type { ProgressState } from '@/types/progress';
import { emptyState } from './migrations';
import { LocalStorageAdapter, type StorageAdapter } from './local-storage/adapter';
import { ProgressRepository, STORAGE_KEY } from './progress-repository';

type Listener = () => void;

export interface ProgressStore {
  getState(): ProgressState;
  subscribe(l: Listener): () => void;
  /** Aplica uma função pura ao estado e persiste. */
  update(fn: (s: ProgressState) => ProgressState): void;
  hydrate(): void;
  reset(): void;
  isHydrated(): boolean;
  replace(state: ProgressState): void;
  repository: ProgressRepository;
}

export function createProgressStore(adapter: StorageAdapter): ProgressStore {
  const repo = new ProgressRepository(adapter);
  let state: ProgressState = emptyState();
  let hydrated = false;
  const listeners = new Set<Listener>();
  const emit = () => listeners.forEach((l) => l());
  return {
    repository: repo,
    getState: () => state,
    isHydrated: () => hydrated,
    subscribe(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    update(fn) {
      state = fn(state);
      repo.save(state);
      emit();
    },
    replace(next) {
      state = next;
      repo.save(state);
      emit();
    },
    hydrate() {
      state = repo.load();
      hydrated = true;
      emit();
    },
    reset() {
      repo.clear();
      state = emptyState();
      emit();
    },
  };
}

export const progressStore = createProgressStore(new LocalStorageAdapter());

/** Sincroniza entre abas: se outra aba alterar o progresso, recarrega. */
export function watchOtherTabs(store: ProgressStore): () => void {
  if (typeof window === 'undefined') return () => {};
  const h = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) store.hydrate();
  };
  window.addEventListener('storage', h);
  return () => window.removeEventListener('storage', h);
}
