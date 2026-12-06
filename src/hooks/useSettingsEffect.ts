'use client';
import { useEffect } from 'react';
import type { Settings } from '@/types/progress';

/** Reflete configurações de acessibilidade em atributos do <html> (usados pelo CSS). */
export function applySettings(s: Settings, root: HTMLElement = document.documentElement): void {
  root.dataset.reducedMotion = String(s.reducedMotion);
  root.dataset.highContrast = String(s.highContrast);
  root.dataset.largeText = String(s.largeText);
}

export function useSettingsEffect(s: Settings): void {
  useEffect(() => applySettings(s), [s.reducedMotion, s.highContrast, s.largeText, s]);
}
