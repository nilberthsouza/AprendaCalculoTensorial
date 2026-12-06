/** Abstração mínima de armazenamento chave-valor. Componentes nunca tocam em localStorage diretamente. */
export interface StorageAdapter {
  get(key: string): string | null;
  set(key: string, value: string): boolean;
  remove(key: string): void;
}

export class MemoryAdapter implements StorageAdapter {
  private m = new Map<string, string>();
  get(key: string) {
    return this.m.get(key) ?? null;
  }
  set(key: string, value: string) {
    this.m.set(key, value);
    return true;
  }
  remove(key: string) {
    this.m.delete(key);
  }
}

/** localStorage com tolerância a falhas (modo privado, cota excedida, SSR). */
export class LocalStorageAdapter implements StorageAdapter {
  private fallback = new MemoryAdapter();
  private available(): Storage | null {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return null;
      return window.localStorage;
    } catch {
      return null;
    }
  }
  get(key: string) {
    const ls = this.available();
    if (!ls) return this.fallback.get(key);
    try {
      return ls.getItem(key) ?? this.fallback.get(key);
    } catch {
      return this.fallback.get(key);
    }
  }
  set(key: string, value: string) {
    const ls = this.available();
    if (!ls) return this.fallback.set(key, value);
    try {
      ls.setItem(key, value);
      return true;
    } catch {
      this.fallback.set(key, value);
      return false;
    }
  }
  remove(key: string) {
    const ls = this.available();
    this.fallback.remove(key);
    try {
      ls?.removeItem(key);
    } catch {
      /* ignora */
    }
  }
}
