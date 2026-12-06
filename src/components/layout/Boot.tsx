'use client';
import { useProgress } from '@/hooks/useProgress';
import { useSettingsEffect } from '@/hooks/useSettingsEffect';

/** Carrega o progresso local e aplica as configurações de acessibilidade ao documento. */
export function Boot() {
  const { state } = useProgress();
  useSettingsEffect(state.settings);
  return null;
}
