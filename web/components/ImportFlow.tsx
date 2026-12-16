import { IMPORT_FLOW } from '@/lib/k1';
const ZONE = { online: ['인터넷 구간', 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200'], media: ['반입 매체', 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'], airgap: ['폐쇄망 구간', 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'] } as const;
export default function ImportFlow() {
  return (
    <ol className="space-y-3">
      {IMPORT_FLOW.map((s, i) => (
        <li key={s.id} className="flex gap-3 rounded-xl border border-line bg-card p-4">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand font-bold text-white">{i + 1}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{s.title}</h3><span className={`rounded-full px-2 py-0.5 text-xs ${ZONE[s.zone][1]}`}>{ZONE[s.zone][0]}</span></div>
            <p className="text-sm text-mute">{s.detail}</p>
            <pre className="mt-2 rounded bg-code p-2 text-xs text-slate-100"><code>{s.cmd}</code></pre>
          </div>
        </li>
      ))}
    </ol>
  );
}
