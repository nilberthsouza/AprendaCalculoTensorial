'use client';
import { useState } from 'react';
import { useMental } from '@/hooks/useMental';
import { recordRound } from '@/storage/mental-store';
import { KenKenGame } from './KenKenGame';
import { MemoryGames } from './MemoryGames';
import { SorobanGame } from './SorobanGame';
import { SpeedDrill } from './SpeedDrill';
import { TechniquesGuide } from './TechniquesGuide';

type Tab = 'treino' | 'tecnicas' | 'soroban' | 'kenken' | 'memoria';
const TABS: [Tab, string][] = [['treino', '⚡ Treino veloz'], ['tecnicas', '📘 Técnicas'], ['soroban', '🧮 Soroban'], ['kenken', '🔢 KenKen'], ['memoria', '🧠 Memória']];

export function CalcHub() {
  const { state, update } = useMental();
  const [tab, setTab] = useState<Tab>('treino');
  const kkTotal = Object.values(state.kenken).reduce((a, b) => a + b, 0);
  return (
    <div className="mm">
      <header>
        <h1>Cálculo mental</h1>
        <p className="mm-muted">Rodadas de 60 s, técnicas, soroban, KenKen infinito e memória numérica. Tudo local: os recordes ficam só neste navegador.</p>
      </header>
      <div className="mm-tabs" role="tablist" aria-label="Seções">
        {TABS.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={`chip ${tab === k ? 'chip-on' : ''}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      {tab === 'treino' && (
        <SpeedDrill
          bestOf={(k) => state.best[k] ?? 0}
          levelOf={(k) => state.level[k] ?? 1}
          onFinish={(k, score, level) => update((s) => recordRound(s, k, score, level))}
        />
      )}
      {tab === 'tecnicas' && <TechniquesGuide />}
      {tab === 'soroban' && <SorobanGame solved={state.sorobanSolved} onSolved={() => update((s) => ({ ...s, sorobanSolved: s.sorobanSolved + 1 }))} />}
      {tab === 'kenken' && (
        <KenKenGame solvedOf={(n) => state.kenken[String(n)] ?? 0} totalSolved={kkTotal} onSolved={(n) => update((s) => ({ ...s, kenken: { ...s.kenken, [n]: (s.kenken[String(n)] ?? 0) + 1 } }))} />
      )}
      {tab === 'memoria' && (
        <MemoryGames
          digitsBest={state.digits}
          flashBest={state.flash}
          pairsBest={(n) => state.pairs[String(n)] ?? 0}
          onDigits={(n) => update((s) => ({ ...s, digits: Math.max(s.digits, n) }))}
          onFlash={(n) => update((s) => ({ ...s, flash: Math.max(s.flash, n) }))}
          onPairs={(n, sec) => update((s) => ({ ...s, pairs: { ...s.pairs, [n]: s.pairs[String(n)] ? Math.min(s.pairs[String(n)]!, sec) : sec } }))}
        />
      )}
    </div>
  );
}
