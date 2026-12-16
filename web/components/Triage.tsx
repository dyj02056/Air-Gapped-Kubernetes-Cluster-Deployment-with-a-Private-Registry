'use client';
import { useState } from 'react';
import Link from 'next/link';
import type { Scenario } from '@/lib/scenarios';
import { CATEGORY_STYLE, FAIL_STAGE } from '@/lib/visual';
import PodLifecycle from './PodLifecycle';
import { SeverityBadge } from './Badge';

export default function Triage({ scenarios }: { scenarios: Scenario[] }) {
  const statuses = Array.from(new Set(scenarios.map((s) => s.status)));
  const [sel, setSel] = useState<string | null>(null);
  const hits = scenarios.filter((s) => s.status === sel);
  return (
    <div className="space-y-5">
      <div role="group" aria-label="kubectl에 보이는 증상 선택" className="flex flex-wrap gap-2">
        {statuses.map((st) => (
          <button key={st} type="button" aria-pressed={sel === st} onClick={() => setSel(st === sel ? null : st)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold ${sel === st ? 'border-brand bg-brand text-white' : 'border-line bg-card'}`}>{st}</button>
        ))}
      </div>
      <div aria-live="polite" className="space-y-4">
        {!sel && <p className="text-mute">👆 <code>kubectl get</code> 에 보이는 상태를 고르세요.</p>}
        {hits.map((s) => (
          <div key={s.id} className="rounded-xl border border-line bg-card p-4">
            <div className="flex items-center gap-2"><span className="text-2xl" aria-hidden>{CATEGORY_STYLE[s.category].icon}</span><h2 className="font-bold">#{s.id} {s.title}</h2><span className="ml-auto"><SeverityBadge severity={s.severity} /></span></div>
            <div className="my-2"><PodLifecycle failIdx={FAIL_STAGE[s.slug]} compact /></div>
            <ol className="space-y-1">{s.diagnose.map((d, i) => (
              <li key={i} className="flex items-start gap-2 text-sm"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{i + 1}</span><span className="min-w-0"><b>{d.step}</b><code className="block break-all text-xs text-mute">{d.command}</code></span></li>))}</ol>
            <Link href={`/k2/${s.slug}/`} className="mt-3 inline-block text-sm text-brand">상세 →</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
