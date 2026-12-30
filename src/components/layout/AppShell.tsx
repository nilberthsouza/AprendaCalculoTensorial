'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { curriculum } from '@/curriculum';
import { COURSES, courseFromPath } from '@/curriculum/courses';
import { useCourseTheme } from '@/hooks/useCourseTheme';
import { useProgress } from '@/hooks/useProgress';
import { dueReviewItems } from '@/engine/spaced-repetition/review';
import { liveStreak } from '@/engine/progression/streak';
import { levelFromXp } from '@/engine/progression/xp';
import { localDate } from '@/utils/dates';

const NAV = [
  { href: '/review/', label: 'Revisão', icon: '🔁' },
  { href: '/progress/', label: 'Progresso', icon: '📊' },
  { href: '/settings/', label: 'Ajustes', icon: '⚙️' },
];

/** Marca do curso Espaços Métricos: uma bola aberta B(x, r) com centro e raio. */
export function MetricMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden focusable="false">
      <circle cx="16" cy="16" r="11.5" fill="rgba(255,255,255,0.18)" stroke="#fff" strokeWidth="2.2" strokeDasharray="3.2 2.4" />
      <line x1="16" y1="16" x2="25.2" y2="9.6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="16" r="2.6" fill="#fff" />
      <circle cx="25.2" cy="9.6" r="1.8" fill="none" stroke="#fff" strokeWidth="1.6" />
    </svg>
  );
}

/** Marca do curso Teoria de Grupos: um triângulo com três pontos e uma seta de rotação (simetria). */
export function GroupMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden focusable="false">
      <polygon points="16,6 26,23 6,23" fill="rgba(255,255,255,0.18)" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="16" cy="6" r="2.2" fill="#fff" />
      <circle cx="26" cy="23" r="2.2" fill="#fff" />
      <circle cx="6" cy="23" r="2.2" fill="#fff" />
      <path d="M21 15 A6 6 0 0 1 11 16" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
      <polygon points="9,13.5 13.2,15.6 9.6,18.2" fill="#fff" />
    </svg>
  );
}

/** Marca do curso Quântica: o ket |ψ⟩ dentro de um círculo (esfera de Bloch vista de lado). */
export function QuantumMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden focusable="false">
      <circle cx="16" cy="16" r="11" fill="rgba(255,255,255,0.18)" stroke="#fff" strokeWidth="2" />
      <ellipse cx="16" cy="16" rx="11" ry="4" fill="none" stroke="#fff" strokeWidth="1.2" strokeDasharray="2.5 2" />
      <line x1="16" y1="16" x2="22" y2="8.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <circle cx="22" cy="8.5" r="2" fill="#fff" />
    </svg>
  );
}

/** Marca do curso Mecânica Analítica: um pêndulo (pivô, haste, massa e arco de oscilação). */
export function MechanicsMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden focusable="false">
      <path d="M7 22 A12 12 0 0 0 25 22" fill="none" stroke="#fff" strokeWidth="1.4" strokeDasharray="2.5 2.5" opacity="0.7" />
      <line x1="16" y1="5" x2="22" y2="21" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="5" r="2" fill="#fff" />
      <circle cx="22.4" cy="22.2" r="3.6" fill="#fff" />
    </svg>
  );
}

/** Marca do curso Deep Learning: uma rede pequena (3 → 2 → 1 neurônios). */
export function DeepLearningMark() {
  const L = [[7, 9], [7, 16], [7, 23]];
  const M = [[16, 12], [16, 20]];
  return (
    <svg viewBox="0 0 32 32" aria-hidden focusable="false">
      {L.flatMap(([x, y], i) => M.map(([mx, my], j) => <line key={`a${i}${j}`} x1={x} y1={y} x2={mx} y2={my} stroke="#fff" strokeWidth="1.2" opacity="0.65" />))}
      {M.map(([mx, my], j) => <line key={`b${j}`} x1={mx} y1={my} x2="25" y2="16" stroke="#fff" strokeWidth="1.2" opacity="0.65" />)}
      {[...L, ...M, [25, 16]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.6" fill="#fff" />)}
    </svg>
  );
}

/** Marca do curso Cálculo Mental: contas de um soroban (barra e contas do céu e da terra). */
export function MentalMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden focusable="false">
      <rect x="4" y="5" width="24" height="22" rx="3" fill="rgba(255,255,255,0.18)" stroke="#fff" strokeWidth="2" />
      <line x1="4" y1="12" x2="28" y2="12" stroke="#fff" strokeWidth="2" />
      {[10, 16, 22].map((x) => (
        <g key={x}>
          <line x1={x} y1="5" x2={x} y2="27" stroke="#fff" strokeWidth="1.2" opacity="0.7" />
          <ellipse cx={x} cy="9" rx="2.6" ry="1.8" fill="#fff" />
          <ellipse cx={x} cy="16" rx="2.6" ry="1.8" fill="#fff" />
          <ellipse cx={x} cy="20" rx="2.6" ry="1.8" fill="#fff" />
        </g>
      ))}
    </svg>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { state, hydrated } = useProgress();
  const path = (usePathname() ?? '/').replace(/\/?$/, '/');
  const course = courseFromPath(path);
  useCourseTheme(course);
  const nav = [{ href: COURSES[course].href, label: 'Mapa', icon: '🗺️' }, ...NAV];
  const due = hydrated ? dueReviewItems(state, curriculum, new Date()).length : 0;
  const streak = liveStreak(state.streak, localDate(new Date()));
  return (
    <div className="shell">
      <a href="#main" className="skip-link">
        Pular para o conteúdo
      </a>
      <header className="topbar">
        <div className="brands">
          <Link href="/" className={`brand brand-tensor ${course === 'tensor' ? 'brand-on' : 'brand-off'}`} aria-label="Tensor Academy — início" aria-current={path === '/' ? 'page' : undefined}>
            <span className="brand-mark" aria-hidden>
              T<sup>i</sup><sub>j</sub>
            </span>
            <span className="brand-name">Tensor Academy</span>
          </Link>
          <span className="brand-sep" aria-hidden />
          <Link href="/metricos/" className={`brand brand-metric ${course === 'metric' ? 'brand-on' : 'brand-off'}`} aria-label="Espaços Métricos Academy — início" aria-current={path === '/metricos/' ? 'page' : undefined}>
            <span className="brand-mark" aria-hidden>
              <MetricMark />
            </span>
            <span className="brand-name">Espaços Métricos Academy</span>
          </Link>
          <span className="brand-sep" aria-hidden />
          <Link href="/grupos/" className={`brand brand-group ${course === 'group' ? 'brand-on' : 'brand-off'}`} aria-label="Group Theory Academy — início" aria-current={path === '/grupos/' ? 'page' : undefined}>
            <span className="brand-mark" aria-hidden>
              <GroupMark />
            </span>
            <span className="brand-name">Group Theory Academy</span>
          </Link>
          <span className="brand-sep" aria-hidden />
          <Link href="/quantica/" className={`brand brand-quantum ${course === 'quantum' ? 'brand-on' : 'brand-off'}`} aria-label="Quantum Academy — início" aria-current={path === '/quantica/' ? 'page' : undefined}>
            <span className="brand-mark" aria-hidden>
              <QuantumMark />
            </span>
            <span className="brand-name">Quantum Academy</span>
          </Link>
          <span className="brand-sep" aria-hidden />
          <Link href="/mecanica/" className={`brand brand-mechanics ${course === 'mechanics' ? 'brand-on' : 'brand-off'}`} aria-label="Mecânica Analítica Academy — início" aria-current={path === '/mecanica/' ? 'page' : undefined}>
            <span className="brand-mark" aria-hidden>
              <MechanicsMark />
            </span>
            <span className="brand-name">Mecânica Analítica Academy</span>
          </Link>
          <span className="brand-sep" aria-hidden />
          <Link href="/deeplearning/" className={`brand brand-deeplearning ${course === 'deeplearning' ? 'brand-on' : 'brand-off'}`} aria-label="Deep Learning Academy — início" aria-current={path === '/deeplearning/' ? 'page' : undefined}>
            <span className="brand-mark" aria-hidden>
              <DeepLearningMark />
            </span>
            <span className="brand-name">Deep Learning Academy</span>
          </Link>
          <span className="brand-sep" aria-hidden />
          <Link href="/calculo/" className={`brand brand-mental ${course === 'mental' ? 'brand-on' : 'brand-off'}`} aria-label="Cálculo Mental Academy — início" aria-current={path === '/calculo/' ? 'page' : undefined}>
            <span className="brand-mark" aria-hidden>
              <MentalMark />
            </span>
            <span className="brand-name">Cálculo Mental Academy</span>
          </Link>
        </div>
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
        {nav.map((n) => {
          const active = n.href === '/' || n.href === '/metricos/' || n.href === '/quantica/' || n.href === '/calculo/' ? path === n.href : path.startsWith(n.href);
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
