'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { progressStore, watchOtherTabs, type ProgressStore } from '@/storage/progress-store';
import { emptyState } from '@/storage/migrations';
import type { ProgressState } from '@/types/progress';

const SERVER_STATE = emptyState();

export function useProgress(store: ProgressStore = progressStore): { state: ProgressState; store: ProgressStore; hydrated: boolean } {
  const state = useSyncExternalStore(store.subscribe, store.getState, () => SERVER_STATE);
  const hydrated = useSyncExternalStore(
    store.subscribe,
    store.isHydrated,
    () => false,
  );
  useEffect(() => {
    if (!store.isHydrated()) store.hydrate();
    return watchOtherTabs(store);
  }, [store]);
  return { state, store, hydrated };
}
