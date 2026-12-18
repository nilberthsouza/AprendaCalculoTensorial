'use client';
import { useRef, useState } from 'react';
import { useProgress } from '@/hooks/useProgress';
import { updateSettings } from '@/engine/progression/reducers';
import type { Settings } from '@/types/progress';

const OPTIONS: { key: keyof Settings; label: string; help: string }[] = [
  { key: 'soundEffects', label: 'Efeitos sonoros', help: 'Toca sons ao começar a lição, acertar, errar e concluir.' },
  { key: 'reducedMotion', label: 'Reduzir movimento', help: 'Desativa animações e transições.' },
  { key: 'highContrast', label: 'Alto contraste', help: 'Bordas e cores mais fortes.' },
  { key: 'largeText', label: 'Texto grande', help: 'Aumenta o tamanho base do texto.' },
];

export function SettingsPanel() {
  const { state, store } = useProgress();
  const [msg, setMsg] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const exportJson = () => {
    const blob = new Blob([store.repository.exportJson(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tensor-academy-progresso.json';
    a.click();
    URL.revokeObjectURL(url);
    setMsg('Backup exportado.');
  };

  const importFile = async (f: File) => {
    const parsed = store.repository.importJson(await f.text());
    if (!parsed) return setMsg('Arquivo inválido: nada foi alterado.');
    store.replace(parsed);
    setMsg('Progresso importado.');
  };

  return (
    <div className="page">
      <h1>Ajustes</h1>
      <section className="card" aria-labelledby="h-a11y">
        <h2 id="h-a11y">Som e acessibilidade</h2>
        {OPTIONS.map((o) => (
          <label key={o.key} className="switch-row">
            <input type="checkbox" checked={state.settings[o.key]} onChange={(e) => store.update((s) => updateSettings(s, { [o.key]: e.target.checked }))} />
            <span>
              <b>{o.label}</b>
              <small>{o.help}</small>
            </span>
          </label>
        ))}
      </section>

      <section className="card" aria-labelledby="h-data">
        <h2 id="h-data">Seus dados</h2>
        <p>Tudo fica salvo apenas neste navegador (localStorage). Nada é enviado para servidor algum.</p>
        <div className="row">
          <button type="button" className="btn btn-secondary" onClick={exportJson}>
            Exportar backup
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => fileRef.current?.click()}>
            Importar backup
          </button>
          <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importFile(e.target.files[0])} />
        </div>
        {!confirming ? (
          <button type="button" className="btn btn-danger-outline" onClick={() => setConfirming(true)}>
            Apagar todo o progresso…
          </button>
        ) : (
          <div className="confirm" role="alertdialog" aria-labelledby="confirm-t">
            <p id="confirm-t">
              <b>Isso apaga XP, lições, sequência e revisões deste navegador e não pode ser desfeito.</b>
            </p>
            <div className="row">
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  store.reset();
                  setConfirming(false);
                  setMsg('Progresso apagado.');
                }}
              >
                Sim, apagar tudo
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)}>
                Cancelar
              </button>
            </div>
          </div>
        )}
        {msg && (
          <p role="status" className="panel-note">
            {msg}
          </p>
        )}
      </section>
    </div>
  );
}
