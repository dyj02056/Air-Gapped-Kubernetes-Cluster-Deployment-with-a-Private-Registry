import type { Severity } from '@/lib/scenarios';
const MAP: Record<Severity, { label: string; cls: string }> = {
  high: { label: '높음', cls: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200' },
  medium: { label: '중간', cls: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200' },
  low: { label: '낮음', cls: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200' },
};
export function SeverityBadge({ severity }: { severity: Severity }) {
  const m = MAP[severity];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${m.cls}`}>심각도 {m.label}</span>;
}
export function Pill({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full border border-line px-2 py-0.5 text-xs text-mute">{children}</span>;
}
