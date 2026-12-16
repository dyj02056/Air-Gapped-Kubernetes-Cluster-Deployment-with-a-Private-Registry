'use client';
import { useState } from 'react';
import Link from 'next/link';
import type { Scenario } from '@/lib/scenarios';
import { SeverityBadge } from './Badge';

export default function Triage({ scenarios }: { scenarios: Scenario[] }) {
  const statuses = Array.from(new Set(scenarios.map((s) => s.status)));
  const [sel, setSel] = useState<string | null>(null);
  const hits = scenarios.filter((s) => s.status === sel);
  return (
    <div className="space-y-6">
      <div role="group" aria-label="kubectl에 보이는 증상 선택" className="flex flex-wrap gap-2">
        {statuses.map((st) => (
          <button key={st} type="button" aria-pressed={sel === st} onClick={() => setSel(st === sel ? null : st)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold ${sel === st ? 'border-brand bg-brand text-white' : 'border-line bg-card'}`}>{st}</button>
        ))}
      </div>
      <div aria-live="polite">
        {!sel && <p className="text-mute">위에서 <code>kubectl get</code> 에 보이는 상태를 고르세요.</p>}
        {hits.map((s) => (
          <div key={s.id} className="mb-4 rounded-xl border border-line bg-card p-5">
            <div className="flex items-center justify-between"><h2 className="text-lg font-bold">#{s.id} {s.title}</h2><SeverityBadge severity={s.severity} /></div>
            <ol className="mt-3 list-decimal space-y-2 pl-5">{s.diagnose.map((d, i) => (
              <li key={i}><b>{d.step}</b><pre className="mt-1 rounded bg-code p-2 text-xs text-slate-100"><code>{d.command}</code></pre></li>))}</ol>
            <Link href={`/k2/${s.slug}/`} className="mt-3 inline-block text-brand">상세 보기 →</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
