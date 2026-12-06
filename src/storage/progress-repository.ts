import { migrate, emptyState } from './migrations';
import type { StorageAdapter } from './local-storage/adapter';
import type { ProgressState } from '@/types/progress';

export const STORAGE_KEY = 'tensor-academy:progress';

export class ProgressRepository {
  constructor(private adapter: StorageAdapter) {}

  load(): ProgressState {
    const raw = this.adapter.get(STORAGE_KEY);
    if (!raw) return emptyState();
    try {
      return migrate(JSON.parse(raw));
    } catch {
      return emptyState(); // JSON corrompido
    }
  }

  save(state: ProgressState): boolean {
    return this.adapter.set(STORAGE_KEY, JSON.stringify(state));
  }

  clear(): void {
    this.adapter.remove(STORAGE_KEY);
  }

  /** Exporta o progresso como JSON (backup manual). */
  exportJson(state: ProgressState): string {
    return JSON.stringify(state, null, 2);
  }

  /** Importa JSON de backup; retorna null se inválido. */
  importJson(text: string): ProgressState | null {
    try {
      const parsed: unknown = JSON.parse(text);
      if (typeof parsed !== 'object' || parsed === null) return null;
      return migrate(parsed);
    } catch {
      return null;
    }
  }
}
