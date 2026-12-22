'use client';
import type { LearnStep } from '@/types/curriculum';
import { RichText } from '../math/RichText';
import { Tex } from '../math/Tex';
import { Visual } from '../visualizations/registry';

export function LearnCard({ step, onContinue }: { step: LearnStep; onContinue: () => void }) {
  return (
    <section className="learn" aria-labelledby={`${step.id}-t`}>
      <p className="exercise-kind">Conceito</p>
      <h2 id={`${step.id}-t`} className="learn-title">
        {step.title}
      </h2>
      <p className="learn-body">
        <RichText text={step.body} />
      </p>
      {step.math?.map((m, i) => <Tex key={i} tex={m} display className="exercise-math" />)}
      {step.key && (
        <p className="learn-key">
          <span className="learn-key-tag">Guarde</span>
          <RichText text={step.key} />
        </p>
      )}
      {step.visual && <Visual spec={step.visual} />}
      <div className="action-bar">
        <button type="button" className="btn btn-primary" onClick={onContinue}>
          Entendi, continuar
        </button>
      </div>
    </section>
  );
}
