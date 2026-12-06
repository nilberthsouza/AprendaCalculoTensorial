import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync('src/app/globals.css', 'utf8');
const rule = (selector: string) => new RegExp(`^\\${selector} \\{([^}]*)\\}`, 'm').exec(css)?.[1] ?? '';

describe('layout da lição em telas estreitas', () => {
  // jsdom não calcula layout: este teste fixa a causa. Sem minmax(0, 1fr) a coluna da grade cresce até a
  // largura da maior fórmula e a página inteira rola na horizontal em 375 px.
  it('a coluna da lição pode encolher, para a fórmula larga rolar dentro do próprio bloco', () => {
    expect(rule('.lesson-shell')).toContain('grid-template-columns: minmax(0, 1fr)');
    expect(rule('.katex-display')).toContain('overflow-x: auto');
  });
});
