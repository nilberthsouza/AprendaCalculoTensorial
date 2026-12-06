import { Tex } from './Tex';
import { tokenize } from './tokenize';

/** Texto com `$matemática$` e `**negrito**`. */
export function RichText({ text, className }: { text: string; className?: string }) {
  const tokens = tokenize(text);
  return (
    <span className={className}>
      {tokens.map((tk, i) => {
        if (tk.t === 'math') return <Tex key={i} tex={tk.v} display={tk.display} />;
        if (tk.t === 'bold') return <strong key={i}>{tk.v}</strong>;
        return <span key={i}>{tk.v}</span>;
      })}
    </span>
  );
}
