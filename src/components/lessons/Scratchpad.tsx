'use client';
import { calculate, formatResult } from '@/math/calc';
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';

type Stroke = { erase: boolean; points: [number, number][] };

/**
 * Quadro de rascunho para fazer contas durante um exercício: desenhar (mouse, caneta ou dedo) ou digitar.
 * Nada é salvo. O conteúdo sobrevive a fechar e reabrir o quadro e é apagado quando `resetKey` muda
 * (outra questão).
 */
export function Scratchpad({ resetKey }: { resetKey: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="scratch-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span aria-hidden>✏️</span> Rascunho
      </button>
      {/* Fica montado mesmo fechado, para não perder as contas. */}
      <Board key={resetKey} hidden={!open} onClose={() => setOpen(false)} />
    </>
  );
}

function Board({ hidden, onClose }: { hidden: boolean; onClose: () => void }) {
  const [mode, setMode] = useState<'draw' | 'type' | 'calc'>('draw');
  const [expr, setExpr] = useState('');
  const [erase, setErase] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [text, setText] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  const current = useRef<Stroke | null>(null);
  const list = useRef<Stroke[]>(strokes);
  list.current = strokes;

  const redraw = useCallback(() => {
    const el = canvas.current;
    if (!el || !el.clientWidth) return;
    const ratio = window.devicePixelRatio || 1;
    const w = Math.round(el.clientWidth * ratio);
    const h = Math.round(el.clientHeight * ratio);
    if (el.width !== w || el.height !== h) {
      el.width = w;
      el.height = h;
    }
    const ctx = el.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, el.clientWidth, el.clientHeight);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = getComputedStyle(el).color;
    for (const s of current.current ? [...list.current, current.current] : list.current) {
      ctx.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over';
      ctx.lineWidth = s.erase ? 22 : 2.5;
      ctx.beginPath();
      s.points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      if (s.points.length === 1) ctx.lineTo(s.points[0]![0] + 0.1, s.points[0]![1]);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  }, []);

  useEffect(redraw, [strokes, hidden, mode, redraw]);
  useEffect(() => {
    window.addEventListener('resize', redraw);
    return () => window.removeEventListener('resize', redraw);
  }, [redraw]);

  const at = (e: PointerEvent<HTMLCanvasElement>): [number, number] => {
    const box = e.currentTarget.getBoundingClientRect();
    return [e.clientX - box.left, e.clientY - box.top];
  };
  const end = () => {
    const s = current.current;
    if (!s) return;
    current.current = null;
    setStrokes((all) => [...all, s]);
  };
  const clear = () => (mode === 'draw' ? setStrokes([]) : mode === 'type' ? setText('') : setExpr(''));

  return (
    <section className="scratch" aria-label="Quadro de rascunho" hidden={hidden} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="scratch-bar">
        <div role="group" aria-label="Modo do rascunho" className="scratch-group">
          <Chip on={mode === 'draw'} onClick={() => setMode('draw')}>Desenhar</Chip>
          <Chip on={mode === 'type'} onClick={() => setMode('type')}>Digitar</Chip>
          <Chip on={mode === 'calc'} onClick={() => setMode('calc')}>Calculadora</Chip>
        </div>
        {mode === 'draw' && (
          <div role="group" aria-label="Ferramenta" className="scratch-group">
            <Chip on={!erase} onClick={() => setErase(false)}>Caneta</Chip>
            <Chip on={erase} onClick={() => setErase(true)}>Borracha</Chip>
            <button type="button" className="chip" disabled={!strokes.length} onClick={() => setStrokes((all) => all.slice(0, -1))}>
              Desfazer
            </button>
          </div>
        )}
        <div className="scratch-group scratch-end">
          <button type="button" className="chip" disabled={mode === 'draw' ? !strokes.length : mode === 'type' ? !text : !expr} onClick={clear}>
            Limpar
          </button>
          <button type="button" className="chip" aria-label="Fechar rascunho" onClick={onClose}>
            ✕
          </button>
        </div>
      </div>
      {mode === 'calc' ? (
        <Calculator expr={expr} onChange={setExpr} />
      ) : mode === 'draw' ? (
        <canvas
          ref={canvas}
          className={erase ? 'scratch-canvas scratch-erasing' : 'scratch-canvas'}
          role="img"
          aria-label="Área de desenho. Para escrever com o teclado, use o modo Digitar."
          onPointerDown={(e) => {
            if (e.button > 0) return;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            current.current = { erase, points: [at(e)] };
            redraw();
          }}
          onPointerMove={(e) => {
            if (!current.current) return;
            current.current.points.push(at(e));
            redraw();
          }}
          onPointerUp={end}
          onPointerCancel={end}
        />
      ) : (
        <textarea className="scratch-text" aria-label="Rascunho digitado" placeholder="Escreva suas contas aqui…" spellCheck={false} value={text} onChange={(e) => setText(e.target.value)} />
      )}
    </section>
  );
}

const KEYS = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', ',', '(', ')', '+', '^', '√', 'π'];

/** Calculadora de expressões (sem `eval`): digite ou use as teclas; o resultado aparece enquanto se escreve. */
function Calculator({ expr, onChange }: { expr: string; onChange: (v: string) => void }) {
  const value = expr.trim() ? calculate(expr) : null;
  return (
    <div className="scratch-calc">
      <input
        className="scratch-calc-input"
        aria-label="Expressão da calculadora"
        inputMode="decimal"
        autoComplete="off"
        spellCheck={false}
        placeholder="Ex.: (3+4)*2 ou √(9+16)"
        value={expr}
        onChange={(e) => onChange(e.target.value)}
      />
      <output className="scratch-calc-out" aria-live="polite">
        {expr.trim() ? (value === null ? 'expressão incompleta' : `= ${formatResult(value)}`) : 'Use + − × ÷ ^ ( ) √ π; 2(3+4) também vale.'}
      </output>
      <div className="scratch-calc-keys" role="group" aria-label="Teclas">
        {KEYS.map((k) => (
          <button key={k} type="button" className="chip" aria-label={k === '√' ? 'raiz quadrada' : k === 'π' ? 'pi' : undefined} onClick={() => onChange(expr + (k === '√' ? '√(' : k))}>
            {k}
          </button>
        ))}
        <button type="button" className="chip" aria-label="apagar o último caractere" disabled={!expr} onClick={() => onChange(expr.slice(0, -1))}>
          ⌫
        </button>
      </div>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className={on ? 'chip chip-on' : 'chip'} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}
