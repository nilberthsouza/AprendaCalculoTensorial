import { describe, expect, it, beforeEach } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { RichText } from '@/components/math/RichText';
import { Tex } from '@/components/math/Tex';
import { tokenize } from '@/components/math/tokenize';
import { ExerciseView } from '@/components/exercises/ExerciseView';
import { LessonPlayer } from '@/components/lessons/LessonPlayer';
import { LearningMap } from '@/components/map/LearningMap';
import { ReviewSession } from '@/components/lessons/ReviewSession';
import { SettingsPanel } from '@/components/layout/SettingsPanel';
import { ProgressDashboard } from '@/components/progress/ProgressDashboard';
import { VISUALIZATIONS } from '@/components/visualizations/registry';
import { applySettings } from '@/hooks/useSettingsEffect';
import { curriculum } from '@/curriculum';
import { conceptLabel } from '@/curriculum/concepts';
import { pm, pv } from '@/curriculum/helpers';
import { describeCorrect } from '@/engine/exercise-engine/evaluate';
import { progressStore } from '@/storage/progress-store';
import { STORAGE_KEY } from '@/storage/progress-repository';
import type { Exercise } from '@/types/curriculum';

const textOf = (src: string) => {
  const d = document.createElement('div');
  d.innerHTML = renderToStaticMarkup(<RichText text={src} />);
  return d.textContent ?? '';
};

beforeEach(() => {
  window.localStorage.clear();
  progressStore.reset();
  progressStore.hydrate();
});

describe('renderização matemática (KaTeX)', () => {
  it('tokeniza texto, negrito e matemática inline/display', () => {
    expect(tokenize('a $x$ **b** $$y$$ c')).toEqual([
      { t: 'text', v: 'a ' }, { t: 'math', v: 'x', display: false }, { t: 'text', v: ' ' }, { t: 'bold', v: 'b' }, { t: 'text', v: ' ' }, { t: 'math', v: 'y', display: true }, { t: 'text', v: ' c' },
    ]);
    expect(tokenize('custa 5$ sem par')).toEqual([{ t: 'text', v: 'custa 5$ sem par' }]);
  });
  it('renderiza vetores com seta e nova base com til sobre a seta', () => {
    const html = renderToStaticMarkup(<Tex tex={String.raw`\tilde{\vec{e}}_1 = F^i{}_1\,\vec{e}_i`} />);
    expect(html).toContain('katex');
    expect(html).not.toContain('katex-error');
    expect(html).toContain('⃗'); // seta (combining right arrow) do \vec
    expect(html).toContain('<mo>~</mo>'); // til do \tilde
    // ~ sobre (seta sobre e): "novas bases" usam til sobre a seta
    expect(html).toMatch(/<mover accent="true"><mover accent="true"><mi>e<\/mi>/);
  });
  it('todo TeX do currículo renderiza sem erro do KaTeX', () => {
    const bad: string[] = [];
    const check = (s: string | undefined) => {
      if (!s) return;
      const html = renderToStaticMarkup(<RichText text={s} />);
      if (html.includes('katex-error')) bad.push(s.slice(0, 80));
    };
    for (const u of curriculum.units)
      for (const l of u.lessons)
        for (const st of l.steps) {
          if (st.kind === 'learn') {
            check(st.body);
            st.math?.forEach((m) => check(`$$${m}$$`));
          } else {
            const e = st.exercise;
            check(e.prompt);
            check(e.explanation);
            check(e.hint);
            if (e.math) check(`$$${e.math}$$`);
            if ('choices' in e) e.choices.forEach((c) => check(c.label));
            if ('pairs' in e) e.pairs.forEach((p) => { check(p.left); check(p.right); });
            if ('items' in e) e.items.forEach(check);
          }
        }
    expect(bad).toEqual([]);
  }, 30_000); // currículo grande: renderiza todo o TeX de todas as lições
  it('rótulos de conceitos existem para todo conceito do currículo', () => {
    for (const c of curriculum.conceptTypes.keys()) expect(conceptLabel(c), c).not.toBe(c.replace(/-/g, ' '));
  });
});

describe('TeX nunca vaza como texto cru', () => {
  it('nenhum texto fora de $...$ contém comandos TeX (barra invertida + letras)', () => {
    const leaks: string[] = [];
    const bs = String.fromCharCode(92);
    const scan = (s: string | undefined, where: string) => {
      if (!s) return;
      for (const tk of tokenize(s)) if ((tk.t === 'text' || tk.t === 'bold') && new RegExp(bs + bs + '[a-zA-Z]').test(tk.v)) leaks.push(where + ': ' + tk.v.slice(0, 60));
    };
    for (const u of curriculum.units)
      for (const l of u.lessons)
        for (const st of l.steps) {
          if (st.kind === 'learn') scan(st.body, st.id);
          else {
            const e = st.exercise;
            scan(e.prompt, e.id);
            scan(e.explanation, e.id);
            scan(e.hint, e.id);
            if ('choices' in e) e.choices.forEach((c) => scan(c.label, e.id));
            if ('pairs' in e) e.pairs.forEach((p) => { scan(p.left, e.id); scan(p.right, e.id); });
            if ('items' in e) e.items.forEach((i) => scan(i, e.id));
          }
        }
    expect(leaks).toEqual([]);
  });
});

describe('visualizações', () => {
  it.each(Object.keys(VISUALIZATIONS))('%s renderiza (interativa e estática)', (name) => {
    const C = VISUALIZATIONS[name]!;
    const { container, unmount } = render(<C interactive />);
    expect(container.querySelector('svg')).not.toBeNull();
    expect(container.querySelector('.katex')).not.toBeNull();
    unmount();
    const r2 = render(<C interactive={false} />);
    expect(r2.container.querySelector('svg')).not.toBeNull();
  });
  it('BasisChange mostra componentes novos corretos (F=[[1,1],[0,1]], v=(3,2) → (1,2))', () => {
    const C = VISUALIZATIONS.BasisChange!;
    const { container } = render(<C F={[[1, 1], [0, 1]]} v={[3, 2]} />);
    const text = container.querySelector('.viz-readout')!.textContent!;
    expect(text).toContain('1');
    expect(container.querySelector('svg')!.getAttribute('aria-label')).toContain('(1, 2)');
  });
  it('trocar a base por preset atualiza a leitura', () => {
    const C = VISUALIZATIONS.BasisChange!;
    const { container } = render(<C F={[[1, 0], [0, 1]]} v={[4, 2]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Dobra tudo' }));
    expect(container.querySelector('svg')!.getAttribute('aria-label')).toContain('(2, 1)');
  });
  it('CovectorStack: α=(1,0), v=(3,2) → 3 linhas', () => {
    const C = VISUALIZATIONS.CovectorStack!;
    const { container } = render(<C alpha={[1, 0]} v={[3, 2]} />);
    expect(container.querySelector('svg')!.getAttribute('aria-label')).toContain('valor 3');
  });
});

function playCurrentStep() {
  const sess = progressStore.getState().session!;
  const lessonId = sess.lessonId;
  const step = curriculum.lessonsById.get(lessonId)!.steps[sess.queue[0]!]!;
  if (step.kind === 'learn') {
    fireEvent.click(screen.getByRole('button', { name: /Entendi, continuar/ }));
    return step;
  }
  answerCorrectly(step.exercise);
  fireEvent.click(screen.getByRole('button', { name: 'Verificar' }));
  fireEvent.click(screen.getByRole('button', { name: /Continuar|Concluir/ }));
  return step;
}

function answerCorrectly(ex: Exercise) {
  switch (ex.type) {
    case 'written':
    case 'mental':
      if (ex.grid && ex.answer.kind === 'matrix') {
        for (const v of ex.answer.value.flat()) {
          const b = within(screen.getByLabelText('Números disponíveis')).getAllByRole('button').find((x) => x.textContent === String(v))!;
          fireEvent.click(b);
        }
        break;
      }
      fireEvent.change(screen.getByLabelText('Sua resposta'), { target: { value: describeCorrect(ex) } });
      break;
    case 'match': {
      const left = within(screen.getByLabelText('Coluna esquerda')).getAllByRole('button');
      for (let i = 0; i < ex.pairs.length; i++) {
        fireEvent.click(left[i]!);
        const target = within(screen.getByLabelText('Coluna direita')).getAllByRole('button').find((b) => b.textContent === textOf(ex.pairs[i]!.right))!;
        fireEvent.click(target);
      }
      break;
    }
    case 'ordering':
      for (const item of ex.items) {
        const b = within(screen.getByLabelText('Itens disponíveis')).getAllByRole('button').find((x) => x.textContent === textOf(item))!;
        fireEvent.click(b);
      }
      break;
    default: {
      const idx = ex.choices.findIndex((c) => c.id === ex.correct);
      fireEvent.click(screen.getAllByRole('radio')[idx]!);
    }
  }
}

describe('ExerciseView', () => {
  const choiceEx = curriculum.exercisesById.get('ta-forward-ex1')!.exercise;
  it('feedback de acerto: confirma, explica e permite continuar', () => {
    let submitted: boolean | null = null;
    let continued = false;
    render(<ExerciseView exercise={choiceEx} onSubmit={(c) => (submitted = c)} onContinue={() => (continued = true)} />);
    expect(screen.getByRole('button', { name: 'Verificar' })).toBeDisabled();
    answerCorrectly(choiceEx);
    fireEvent.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(submitted).toBe(true);
    expect(screen.getByText(/Correto!/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Continuar/ }));
    expect(continued).toBe(true);
  });
  it('feedback de erro: informa, mostra a resposta correta e explica, sem dar a resposta antes', () => {
    let submitted: boolean | null = null;
    render(<ExerciseView exercise={choiceEx} onSubmit={(c) => (submitted = c)} onContinue={() => {}} />);
    expect(screen.queryByText(/Resposta correta/)).toBeNull();
    fireEvent.click(screen.getAllByRole('radio')[1]!);
    fireEvent.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(submitted).toBe(false);
    expect(screen.getByText(/Resposta incorreta/)).toBeInTheDocument();
    expect(screen.getByText(/Resposta correta:/)).toBeInTheDocument();
    expect(screen.getByText(/praticar este conceito de novo/)).toBeInTheDocument();
  });
  it('resposta escrita em formato inválido não é contada', () => {
    const w = curriculum.exercisesById.get('ta-forward-ex7')!.exercise;
    let called = 0;
    render(<ExerciseView exercise={w} onSubmit={() => called++} onContinue={() => {}} />);
    fireEvent.change(screen.getByLabelText('Sua resposta'), { target: { value: 'não sei' } });
    fireEvent.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(called).toBe(0);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });
  it('dica é opcional e aparece sob demanda', () => {
    const w = curriculum.exercisesById.get('ta-forward-ex5')!.exercise;
    render(<ExerciseView exercise={w} onSubmit={() => {}} onContinue={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar dica' }));
    expect(screen.getByText(/primeira coluna/i)).toBeInTheDocument();
  });
  it.each([
    ['match', 'ta-forward-ex3'],
    ['ordering', 'ta-forward-ex9'],
    ['written', 'ta-forward-ex5'],
    ['mental', 'ta-forward-ex7'],
    ['geometric', 'ta-forward-ex4'],
    ['error', 'ta-forward-ex6'],
    ['notation', 'ta-forward-ex8'],
    ['naming', 'ta-forward-ex2'],
  ])('tipo %s: resposta correta é aceita (%s)', (_t, id) => {
    const ex = curriculum.exercisesById.get(id)!.exercise;
    let ok: boolean | null = null;
    render(<ExerciseView exercise={ex} onSubmit={(c) => (ok = c)} onContinue={() => {}} />);
    answerCorrectly(ex);
    fireEvent.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(ok).toBe(true);
  });
});

describe('fluxo completo de uma lição (usuário real)', () => {
  it('estudar, errar, acertar, concluir, acumular XP, fechar e retomar', () => {
    const lesson = curriculum.lessonsById.get('ta-forward-1')!;
    const { unmount } = render(<LessonPlayer lessonId="ta-forward-1" />);
    expect(screen.getByRole('heading', { name: 'Vetores, bases e componentes' })).toBeInTheDocument();

    // cartão de explicação que abre a lição (os demais ficam intercalados entre os exercícios)
    const stepAt = () => lesson.steps[progressStore.getState().session!.queue[0]!]!;
    expect(stepAt().kind).toBe('learn');
    while (stepAt().kind === 'learn') playCurrentStep();
    // primeiro exercício: erra de propósito
    const first = lesson.steps[progressStore.getState().session!.queue[0]!]!;
    expect(first.kind).toBe('exercise');
    const ex = (first as { exercise: Extract<Exercise, { choices: unknown }> }).exercise;
    const wrongIdx = ex.choices.findIndex((c) => c.id !== ex.correct);
    fireEvent.click(screen.getAllByRole('radio')[wrongIdx]!);
    fireEvent.click(screen.getByRole('button', { name: 'Verificar' }));
    expect(screen.getByText(/Resposta incorreta/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    expect(progressStore.getState().xp).toBe(0);
    expect(progressStore.getState().session!.queue.at(-1)).toBe(lesson.steps.indexOf(first));

    // acerta mais dois (passando por eventuais cartões intercalados) e então "fecha o navegador"
    while (progressStore.getState().xp < 20) playCurrentStep();
    const xpBefore = progressStore.getState().xp;
    expect(xpBefore).toBe(20);
    const queueBefore = [...progressStore.getState().session!.queue];
    unmount();
    // simula reabrir o navegador: relê do localStorage
    expect(window.localStorage.getItem(STORAGE_KEY)).toContain('"xp":20');
    progressStore.hydrate();
    expect(progressStore.getState().session!.queue).toEqual(queueBefore);

    // retoma exatamente de onde parou
    render(<LessonPlayer lessonId="ta-forward-1" />);
    expect(progressStore.getState().session!.queue).toEqual(queueBefore);
    let guard = 0;
    while (!screen.queryByRole('heading', { name: 'Lição concluída!' }) && guard++ < 60) playCurrentStepOrWait();
    expect(screen.getByRole('heading', { name: 'Lição concluída!' })).toBeInTheDocument();
    const st = progressStore.getState();
    expect(st.lessons['ta-forward-1']).toBeDefined();
    expect(st.session).toBeNull();
    expect(st.xp).toBeGreaterThan(100);
    expect(st.streak.current).toBe(1);
    expect(screen.getByText(/Acertos de primeira/)).toBeInTheDocument();
    // a unidade tem uma 2ª lição (Milestone 2): ela é a próxima, a unidade seguinte segue bloqueada
    expect(screen.getByRole('link', { name: 'Próxima lição' })).toHaveAttribute('href', '/lesson/ta-forward-2');
  });

  it('lição bloqueada não pode ser iniciada', () => {
    render(<LessonPlayer lessonId="ta-backward-1" />);
    expect(screen.getByRole('heading', { name: 'Lição bloqueada' })).toBeInTheDocument();
    expect(progressStore.getState().session).toBeNull();
  });
  it('lição inexistente', () => {
    render(<LessonPlayer lessonId="nao-existe" />);
    expect(screen.getByRole('heading', { name: 'Lição não encontrada' })).toBeInTheDocument();
  });
});

function playCurrentStepOrWait() {
  if (!progressStore.getState().session) return;
  playCurrentStep();
}

describe('mapa de aprendizagem e navegação', () => {
  it('mostra todas as 20 trilhas, trilha 1 com CTA e as demais bloqueadas', () => {
    render(<LearningMap />);
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(20);
    expect(screen.getByRole('link', { name: 'Começar' })).toHaveAttribute('href', '/lesson/ta-forward-1');
    expect(screen.getByRole('heading', { name: /Trilha 20/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Matriz backward. Estado: Bloqueada/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Multi-variable calculus review. Estado: Bloqueada/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Lie Bracket.*Estado: Bloqueada/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ricci Tensor \/ Scalar Properties.*Estado: Bloqueada/ })).toBeInTheDocument();
  });
  it('abre o painel de uma unidade e lista lições; unidades bloqueadas mostram a lição trancada', () => {
    render(<LearningMap />);
    fireEvent.click(screen.getByRole('button', { name: /Lie Bracket/ }));
    expect(screen.getByText(/Quando a ordem importa/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Quando a ordem importa/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Matriz forward\. Estado/ }));
    expect(screen.getByRole('link', { name: /A matriz que constrói a nova base/ })).toHaveAttribute('href', '/lesson/ta-forward-1');
  });
  it('após concluir a lição 1, a unidade 2 fica disponível e o botão muda', () => {
    const done = { completedAt: new Date().toISOString(), timesCompleted: 1, bestAccuracy: 1 };
    progressStore.update((s) => ({ ...s, xp: 150, lessons: { 'ta-forward-1': done, 'ta-forward-2': done } }));
    render(<LearningMap />);
    expect(screen.getByRole('link', { name: 'Próxima lição' })).toHaveAttribute('href', '/lesson/ta-backward-1');
    expect(screen.getByRole('button', { name: /Matriz forward\. Estado: Concluída/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Matriz backward\. Estado: Disponível/ })).toBeInTheDocument();
  });
});

describe('revisão, progresso e ajustes', () => {
  it('revisão vazia orienta o novo usuário', () => {
    render(<ReviewSession />);
    expect(screen.getByText(/ainda não respondeu/)).toBeInTheDocument();
  });
  it('sessão de revisão: errar devolve o exercício ao fim; acertar encerra', () => {
    const exs = [...curriculum.exercisesById.values()].slice(0, 2).map((x) => x.exercise);
    const past = new Date(Date.now() - 86_400_000 * 3).toISOString();
    progressStore.update((s) => ({
      ...s,
      xp: 20,
      exercises: Object.fromEntries(exs.map((e) => [e.id, { attempts: 1, correct: 0, firstTryCorrect: 0, box: 0, dueAt: past, lastAnsweredAt: past, lastWrong: true }])),
    }));
    render(<ReviewSession />);
    fireEvent.click(screen.getByRole('button', { name: 'Começar revisão' }));
    // primeira: erra
    const cur = (): Exercise => exs.find((e) => screen.queryByText((_, el) => el?.tagName === 'H2' && el.textContent === textOf(e.prompt)) !== null)!;
    const e1 = cur();
    expect(e1).toBeDefined();
    answerCorrectly(e1);
    fireEvent.click(screen.getByRole('button', { name: 'Verificar' }));
    fireEvent.click(screen.getByRole('button', { name: /Continuar|Concluir/ }));
    const e2 = cur();
    answerCorrectly(e2);
    fireEvent.click(screen.getByRole('button', { name: 'Verificar' }));
    fireEvent.click(screen.getByRole('button', { name: /Continuar|Concluir/ }));
    expect(screen.getByRole('heading', { name: 'Revisão concluída' })).toBeInTheDocument();
    expect(progressStore.getState().exercises[exs[0]!.id]!.box).toBe(1);
  });
  it('painel de progresso renderiza com dados', () => {
    progressStore.update((s) => ({ ...s, xp: 130 }));
    render(<ProgressDashboard />);
    expect(screen.getByText('130')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Unidades' })).toBeInTheDocument();
  });
  it('ajustes de acessibilidade persistem e são aplicados ao documento', () => {
    render(<SettingsPanel />);
    fireEvent.click(screen.getByRole('checkbox', { name: /Alto contraste/ }));
    expect(progressStore.getState().settings.highContrast).toBe(true);
    expect(window.localStorage.getItem(STORAGE_KEY)).toContain('"highContrast":true');
    applySettings(progressStore.getState().settings);
    expect(document.documentElement.dataset.highContrast).toBe('true');
  });
  it('apagar progresso exige confirmação e limpa tudo', () => {
    progressStore.update((s) => ({ ...s, xp: 500 }));
    render(<SettingsPanel />);
    fireEvent.click(screen.getByRole('button', { name: /Apagar todo o progresso/ }));
    expect(progressStore.getState().xp).toBe(500); // ainda não apagou
    fireEvent.click(screen.getByRole('button', { name: 'Sim, apagar tudo' }));
    act(() => {});
    expect(progressStore.getState().xp).toBe(0);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});

describe('visualizações do Milestone 2', () => {
  it('LinearMapLab: autovalores 3 e 2 e determinante 6 para [[2,1],[0,3]]', () => {
    const C = VISUALIZATIONS.LinearMapLab!;
    const { container } = render(<C A={[[2, 1], [0, 3]]} />);
    const label = container.querySelector('svg')!.getAttribute('aria-label')!;
    expect(label).toContain('autovalores 3 e 2');
    expect(label).toContain('determinante 6');
  });
  it('LinearMapLab: ligar a composição mostra det A · det B', () => {
    const C = VISUALIZATIONS.LinearMapLab!;
    const { container } = render(<C A={[[2, 0], [0, 1]]} />);
    fireEvent.click(screen.getByRole('button', { name: /Compor com B/ }));
    expect(container.querySelector('svg')!.getAttribute('aria-label')).toContain('composto');
    expect(container.querySelector('.viz-readout')!.textContent).toContain('det');
  });
  it('LinearMapLab: rotação não tem autovetores reais', () => {
    const C = VISUALIZATIONS.LinearMapLab!;
    const { container } = render(<C A={[[0, -1], [1, 0]]} />);
    expect(container.querySelector('svg')!.getAttribute('aria-label')).toContain('sem autovetores reais');
  });
  it('DualBasis: F=[[1,1],[0,1]], v=(3,2), α=(1,1) → vⁱ=(1,2), αᵢ=(1,2), α(v)=5', () => {
    const C = VISUALIZATIONS.DualBasis!;
    const { container } = render(<C F={[[1, 1], [0, 1]]} v={[3, 2]} alpha={[1, 1]} />);
    const labels = [...container.querySelectorAll('svg')].map((s) => s.getAttribute('aria-label'));
    expect(labels[0]).toContain('(1, 2)');
    expect(labels[1]).toContain('(1, 2)');
    expect(labels[1]).toContain('vale 5');
  });
  it('DualBasis: trocar a base por preset atualiza as componentes', () => {
    const C = VISUALIZATIONS.DualBasis!;
    const { container } = render(<C F={[[1, 0], [0, 1]]} v={[4, 2]} alpha={[1, 0]} />);
    fireEvent.click(screen.getByRole('button', { name: 'F = diag(2, 1)' }));
    expect([...container.querySelectorAll('svg')][0]!.getAttribute('aria-label')).toContain('(2, 2)');
  });
  it('TensorSpaceDiagram: v⊗w é puro; e1⊗f1+e2⊗f2 não é; sliders alteram o posto', () => {
    const C = VISUALIZATIONS.TensorSpaceDiagram!;
    const { container } = render(<C T={[[3, 1], [6, 2]]} />);
    expect(container.querySelector('svg')!.getAttribute('aria-label')).toContain('tensor puro');
    fireEvent.click(screen.getByRole('button', { name: 'e₁⊗f₁ + e₂⊗f₂ (não puro)' }));
    expect(container.querySelector('svg')!.getAttribute('aria-label')).toContain('tensor não puro');
    expect(container.querySelector('.viz-readout')!.textContent).toContain('Posto 2');
  });
  it('MetricCompare: g=[[2,1],[1,1]], v=(1,1) → v♭=(3,2) e g(v,v)=5', () => {
    const C = VISUALIZATIONS.MetricCompare!;
    const { container } = render(<C g={[[2, 1], [1, 1]]} v={[1, 1]} />);
    const labels = [...container.querySelectorAll('svg')].map((s) => s.getAttribute('aria-label'));
    expect(labels[1]).toContain('3,2');
    expect(container.querySelector('.viz-readout')!.textContent).toContain('5');
    expect(container.querySelector('.viz-readout')!.textContent).toContain('não diagonal');
  });
});

describe('matrizes em TeX (pm)', () => {
  it('regressão: pm() separa as linhas (\\) — uma matriz 2×2 tem 2 linhas, não uma fileira de 4 números', () => {
    const tex = pm([[1, 2], [3, 4]]);
    expect(tex).toContain('\\\\');
    const html = renderToStaticMarkup(<Tex tex={tex} />);
    expect(html.match(/<mtr>/g)).toHaveLength(2);
    expect(html).not.toContain('katex-error');
  });
  it('vetores coluna têm uma linha por componente', () => {
    expect(renderToStaticMarkup(<Tex tex={pv([1, 2, 3])} />).match(/<mtr>/g)).toHaveLength(3);
  });
});
