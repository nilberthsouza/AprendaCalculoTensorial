export function ProgressBar({ value, label, color = 'var(--green)', small }: { value: number; label: string; color?: string; small?: boolean }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className={`pbar ${small ? 'pbar-sm' : ''}`} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <div className="pbar-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}
