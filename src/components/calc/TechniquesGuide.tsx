'use client';
import { useState } from 'react';
import { AREA_LABEL, TECHNIQUES, type TechniqueArea } from '@/curriculum/mental-techniques';

const AREAS = Object.keys(AREA_LABEL) as TechniqueArea[];

export function TechniquesGuide() {
  const [area, setArea] = useState<TechniqueArea>('mul');
  return (
    <section className="mm-panel" aria-label="Técnicas">
      <h2>Técnicas de cálculo rápido</h2>
      <p className="mm-muted">Aprenda uma técnica por vez, depois treine no “Treino veloz”. As dicas do treino citam estas técnicas.</p>
      <div className="mm-chips" role="radiogroup" aria-label="Assunto">
        {AREAS.map((a) => <button key={a} role="radio" aria-checked={area === a} className={`chip ${area === a ? 'chip-on' : ''}`} onClick={() => setArea(a)}>{AREA_LABEL[a]}</button>)}
      </div>
      {TECHNIQUES.filter((t) => t.area === area).map((t) => (
        <article key={t.id} className="card mm-tech">
          <h3>{t.title}</h3>
          <p><b>Quando:</b> {t.when}</p>
          <ol>{t.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          <p className="mm-example"><b>Exemplo:</b> {t.example.text}</p>
          {t.pitfall && <p className="mm-muted"><b>Cuidado:</b> {t.pitfall}</p>}
        </article>
      ))}
    </section>
  );
}
