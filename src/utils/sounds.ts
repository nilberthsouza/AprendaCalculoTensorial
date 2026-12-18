export type SoundName = 'start-lesson' | 'correct' | 'wrong' | 'lesson-complete';

// O site pode viver em /<repositorio> (GitHub Pages): o caminho do arquivo precisa do mesmo prefixo.
const url = (name: SoundName) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/sounds/${name}.wav`;

let current: HTMLAudioElement | null = null;

/**
 * Toca um efeito, interrompendo o anterior (cliques rápidos não empilham sons).
 * Som é enfeite: bloqueio de autoplay ou falta de suporte nunca atrapalham o exercício.
 */
export function playSound(name: SoundName, enabled: boolean): void {
  if (!enabled || typeof Audio === 'undefined') return;
  try {
    current?.pause();
    current = new Audio(url(name));
    void current.play()?.catch(() => {});
  } catch {
    /* sem áudio neste ambiente */
  }
}
