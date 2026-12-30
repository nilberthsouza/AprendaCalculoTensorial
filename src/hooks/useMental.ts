'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LocalStorageAdapter } from '@/storage/local-storage/adapter';
import { EMPTY_MENTAL, loadMental, saveMental, type MentalState } from '@/storage/mental-store';

/** Estado dos recordes de cálculo mental; carrega no cliente (evita divergência na hidratação). */
export function useMental() {
  const adapter = useRef(new LocalStorageAdapter());
  const [state, setState] = useState<MentalState>(EMPTY_MENTAL);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setState(loadMental(adapter.current));
    setHydrated(true);
  }, []);
  const update = useCallback((fn: (s: MentalState) => MentalState) => {
    setState((prev) => {
      const next = fn(prev);
      saveMental(adapter.current, next);
      return next;
    });
  }, []);
  return { state, update, hydrated };
}
