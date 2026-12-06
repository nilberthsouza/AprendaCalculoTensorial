'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { curriculum } from '@/curriculum';
import { useProgress } from '@/hooks/useProgress';
import { dueReviewItems } from '@/engine/spaced-repetition/review';
import { liveStreak } from '@/engine/progression/streak';
import { levelFromXp } from '@/engine/progression/xp';
import { localDate } from '@/utils/dates';

const NAV = [
  { href: '/', label: 'Mapa', icon: '🗺️' },
  { href: '/review/', label: 'Revisão', icon: '🔁' },
  { href: '/progress/', label: 'Progresso', icon: '📊' },
  { href: '/settings/', label: 'Ajustes', icon: '⚙️' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const { state, hydrated } = useProgress();
  const path = (usePathname() ?? '/').replace(/\/?$/, '/');
  const due = hydrated ? dueReviewItems(state, curriculum, new Date()).length : 0;
  const streak = liveStreak(state.streak, localDate(new Date()));
  return (
    <div className="shell">
      <a href="#main" className="skip-link">
        Pular para o conteúdo
      </a>
      <header className="topbar">
        <Link href="/" className="brand" aria-label="Tensor Academy — início">
          <span className="brand-mark" aria-hidden>
            T<sup>i</sup><sub>j</sub>
          </span>
          <span className="brand-name">Tensor Academy</span>
        </Link>
        <ul className="stats-bar" aria-label="Suas estatísticas">
          <li title="Sequência de dias" className="pill pill-streak">
            <span aria-hidden>🔥</span> <b>{streak}</b>
            <span className="sr-only"> dias seguidos</span>
          </li>
          <li title="XP acumulado" className="pill pill-xp">
            <span aria-hidden>⚡</span> <b>{state.xp}</b>
            <span className="sr-only"> XP</span>
          </li>
          <li title="Nível" className="pill pill-level">
            <span aria-hidden>🏅</span> <b>{levelFromXp(state.xp)}</b>
            <span className="sr-only"> nível</span>
          </li>
        </ul>
      </header>
      <nav className="nav" aria-label="Navegação principal">
        {NAV.map((n) => {
          const active = n.href === '/' ? path === '/' : path.startsWith(n.href);
          return (
            <Link key={n.href} href={n.href} className={`nav-item ${active ? 'nav-active' : ''}`} aria-current={active ? 'page' : undefined}>
              <span aria-hidden className="nav-icon">
                {n.icon}
              </span>
              <span>{n.label}</span>
              {n.href === '/review/' && due > 0 && <span className="badge" aria-label={`${due} para revisar`}>{due}</span>}
            </Link>
          );
        })}
      </nav>
      <main id="main" className="content">
        {children}
        <footer className="foot">
          Projeto gratuito, sem anúncios e sem conta — seu progresso fica só neste navegador. Licença PolyForm Noncommercial 1.0.0.
        </footer>
      </main>
    </div>
  );
}
