'use client';
import { useState } from 'react';
import Link from 'next/link';
import type { Scenario, Category } from '@/lib/scenarios';
import { CATEGORY_STYLE, SEVERITY_COLOR, FAIL_STAGE, STAGES, shortTitle } from '@/lib/visual';

export default function ScenarioGrid({ scenarios }: { scenarios: Scenario[] }) {
  const cats = Array.from(new Set(scenarios.map((s) => s.category))) as Category[];
  const [cat, setCat] = useState<Category | null>(null);
  const shown = scenarios.filter((s) => !cat || s.category === cat);
  return (
    <div className="space-y-4">
      <div role="group" aria-label="분류 필터" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={!cat} onClick={() => setCat(null)} className={`rounded-full border px-3 py-1 text-sm ${!cat ? 'border-brand bg-brand text-white' : 'border-line bg-card'}`}>전체 {scenarios.length}</button>
        {cats.map((c) => (
          <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(cat === c ? null : c)}
            className={`rounded-full border px-3 py-1 text-sm ${cat === c ? 'border-brand bg-brand text-white' : 'border-line bg-card'}`}>{CATEGORY_STYLE[c].icon} {c}</button>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((s) => (
          <Link key={s.id} href={`/k2/${s.slug}/`} className="block overflow-hidden rounded-xl border border-line bg-card hover:border-brand">
            <div className="h-1.5" style={{ background: SEVERITY_COLOR[s.severity] }} aria-hidden />
            <div className="p-4">
              <div className="flex items-center justify-between"><span className="text-3xl" aria-hidden>{CATEGORY_STYLE[s.category].icon}</span><span className="text-sm font-bold text-mute">#{s.id}</span></div>
              <h2 className="mt-1 font-bold">{s.status}</h2>
              <p className="line-clamp-1 text-sm text-mute">{shortTitle(s.title)}</p>
              <div className="mt-2 flex items-center gap-1" aria-label={`장애 단계: ${STAGES[FAIL_STAGE[s.slug]]}`}>
                {STAGES.map((_, i) => (<span key={i} className="h-2 flex-1 rounded-full" style={{ background: i === FAIL_STAGE[s.slug] ? '#ef4444' : 'currentColor', opacity: i === FAIL_STAGE[s.slug] ? 1 : 0.15 }} />))}
              </div>
              <div className="mt-1 text-xs text-mute">장애 단계: <b className="text-red-500">{STAGES[FAIL_STAGE[s.slug]]}</b></div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
