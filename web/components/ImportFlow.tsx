import { IMPORT_FLOW } from '@/lib/k1';
const ZONES = [
  { key: 'online', label: '① 인터넷 구간', cls: 'bg-sky-100 dark:bg-sky-950', dot: 'bg-sky-600' },
  { key: 'media', label: '② 반입 매체', cls: 'bg-amber-100 dark:bg-amber-950', dot: 'bg-amber-600' },
  { key: 'airgap', label: '③ 폐쇄망 구간', cls: 'bg-emerald-100 dark:bg-emerald-950', dot: 'bg-emerald-600' },
] as const;

export default function ImportFlow() {
  let n = 0;
  return (
    <div className="grid gap-3 md:grid-cols-[1fr_0.6fr_2fr]">
      {ZONES.map((z) => (
        <section key={z.key} className={`rounded-2xl p-3 ${z.cls}`}>
          <h3 className="mb-2 text-sm font-bold">{z.label}</h3>
          <ol className="space-y-2">
            {IMPORT_FLOW.filter((s) => s.zone === z.key).map((s) => {
              n += 1;
              return (
                <li key={s.id} className="rounded-lg bg-card p-2">
                  <div className="flex items-center gap-2 font-semibold"><span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs text-white ${z.dot}`}>{n}</span>{s.title}</div>
                  <details className="text-xs"><summary className="cursor-pointer text-mute">명령</summary><pre className="mt-1 rounded bg-code p-2 text-slate-100"><code>{s.cmd}</code></pre></details>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
