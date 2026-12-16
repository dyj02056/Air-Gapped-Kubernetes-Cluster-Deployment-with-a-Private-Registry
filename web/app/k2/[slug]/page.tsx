import { notFound } from 'next/navigation';
import Link from 'next/link';
import { loadScenarios, readManifest } from '@/lib/scenarios';
import { SeverityBadge, Pill } from '@/components/Badge';
import Code from '@/components/Code';
import PodLifecycle from '@/components/PodLifecycle';
import { CATEGORY_STYLE, FAIL_STAGE, STAGES, shortTitle } from '@/lib/visual';

export function generateStaticParams() { return loadScenarios().map((s) => ({ slug: s.slug })); }

export default async function Detail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const list = loadScenarios();
  const s = list.find((x) => x.slug === slug);
  if (!s) notFound();
  const dir = `${s.id}-${s.slug}`;
  const idx = list.indexOf(s);
  const prev = list[idx - 1], next = list[idx + 1];
  const st = CATEGORY_STYLE[s.category];
  return (
    <article className="min-w-0 space-y-6">
      <header className="flex flex-wrap items-center gap-2">
        <span className="text-4xl" aria-hidden>{st.icon}</span>
        <div><h1 className="text-2xl font-extrabold">#{s.id} {s.status}</h1><p className="text-sm text-mute">{shortTitle(s.title)}</p></div>
        <div className="ml-auto flex gap-2"><SeverityBadge severity={s.severity} /><Pill>{s.category}</Pill></div>
      </header>

      <section className="rounded-xl border border-line bg-card p-3" aria-label="장애 위치">
        <h2 className="mb-1 text-sm font-bold">어디서 막히나: <span className="text-red-500">{STAGES[FAIL_STAGE[s.slug]]}</span></h2>
        <PodLifecycle failIdx={FAIL_STAGE[s.slug]} />
      </section>

      <section aria-label="진단 순서">
        <h2 className="mb-2 font-bold">진단 {s.diagnose.length}단계</h2>
        <ol className="relative space-y-2 border-l-4 border-brand/30 pl-4">
          {s.diagnose.map((d, i) => (
            <li key={i} className="relative rounded-lg border border-line bg-card p-3">
              <span className="absolute -left-[30px] top-3 flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">{i + 1}</span>
              <div className="font-semibold">{d.step}</div>
              <Code>{d.command}</Code>
              <p className="line-clamp-2 text-xs text-mute">👀 {d.look}</p>
            </li>))}
        </ol>
      </section>

      <section className="grid gap-3 md:grid-cols-3" aria-label="요약">
        <div className="min-w-0 rounded-xl border-t-4 border-red-500 bg-card p-3"><h2 className="font-bold">🔎 원인</h2><p className="text-sm">{s.rootCause}</p></div>
        <div className="min-w-0 rounded-xl border-t-4 border-emerald-500 bg-card p-3"><h2 className="font-bold">🛠 해결</h2><ul className="list-disc pl-4 text-sm">{s.fix.slice(0, 3).map((f, i) => <li key={i}>{f}</li>)}</ul></div>
        <div className="min-w-0 rounded-xl border-t-4 border-sky-500 bg-card p-3"><h2 className="font-bold">🛡 예방</h2><ul className="list-disc pl-4 text-sm">{s.prevent.slice(0, 3).map((f, i) => <li key={i}>{f}</li>)}</ul></div>
      </section>

      <section className="space-y-1" aria-label="관측">
        <details className="rounded-xl border border-line bg-card p-3"><summary className="cursor-pointer font-semibold">🔔 알림 · 로그 쿼리</summary>
          <Code label={`Alertmanager: ${s.alert.name}`}>{s.alert.expr}</Code><Code label="Loki LogQL">{s.lokiQuery}</Code></details>
        <details className="rounded-xl border border-line bg-card p-3"><summary className="cursor-pointer font-semibold">🧪 재현 / 매니페스트</summary>
          <Code label="재현">{s.reproduce.join('\n')}</Code>
          <div className="grid gap-3 md:grid-cols-2"><div className="min-w-0"><h3 className="text-sm font-bold text-red-500">broken.yaml</h3><Code>{readManifest(dir, 'broken.yaml')}</Code></div>
            <div className="min-w-0"><h3 className="text-sm font-bold text-emerald-500">fixed.yaml</h3><Code>{readManifest(dir, 'fixed.yaml')}</Code></div></div></details>
      </section>

      <nav className="flex justify-between text-sm" aria-label="시나리오 이동">
        {prev ? <Link href={`/k2/${prev.slug}/`} className="text-brand">← #{prev.id} {prev.status}</Link> : <span />}
        {next ? <Link href={`/k2/${next.slug}/`} className="text-brand">#{next.id} {next.status} →</Link> : <span />}
      </nav>
    </article>
  );
}
