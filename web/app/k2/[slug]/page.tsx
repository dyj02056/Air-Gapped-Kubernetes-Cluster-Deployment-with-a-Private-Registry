import fs from 'node:fs';
import path from 'node:path';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { loadScenarios, readManifest, SCENARIOS_ROOT } from '@/lib/scenarios';
import { SeverityBadge, Pill } from '@/components/Badge';
import Code from '@/components/Code';

export function generateStaticParams() { return loadScenarios().map((s) => ({ slug: s.slug })); }

export default async function Detail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const list = loadScenarios();
  const s = list.find((x) => x.slug === slug);
  if (!s) notFound();
  const dir = fs.readdirSync(SCENARIOS_ROOT).find((d) => d === `${s.id}-${s.slug}`) ?? `${s.id}-${s.slug}`;
  const idx = list.indexOf(s);
  const prev = list[idx - 1], next = list[idx + 1];
  return (
    <article className="min-w-0 space-y-8">
      <header>
        <div className="flex flex-wrap items-center gap-2"><span className="text-3xl font-black text-brand">#{s.id}</span><SeverityBadge severity={s.severity} /><Pill>{s.category}</Pill><Pill>{s.status}</Pill></div>
        <h1 className="mt-2 text-3xl font-extrabold">{s.title}</h1>
        <p className="mt-1 text-mute">{s.symptom}</p>
      </header>
      <section><h2 className="mb-2 text-xl font-bold">1. 재현</h2><Code>{s.reproduce.join('\n')}</Code></section>
      <section><h2 className="mb-3 text-xl font-bold">2. 진단 순서</h2>
        <ol className="space-y-3">{s.diagnose.map((d, i) => (
          <li key={i} className="flex gap-3 rounded-xl border border-line bg-card p-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand font-bold text-white">{i + 1}</span>
            <div className="min-w-0 flex-1"><h3 className="font-semibold">{d.step}</h3><Code>{d.command}</Code><p className="text-sm text-mute">👀 {d.look}</p></div>
          </li>))}</ol></section>
      <section className="rounded-xl border border-line bg-card p-4"><h2 className="mb-1 text-xl font-bold">3. 원인</h2><p>{s.rootCause}</p></section>
      <section className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0 rounded-xl border border-line bg-card p-4"><h2 className="mb-1 text-xl font-bold">4. 해결</h2><ul className="list-disc pl-5">{s.fix.map((f, i) => <li key={i}>{f}</li>)}</ul></div>
        <div className="min-w-0 rounded-xl border border-line bg-card p-4"><h2 className="mb-1 text-xl font-bold">5. 예방</h2><ul className="list-disc pl-5">{s.prevent.map((f, i) => <li key={i}>{f}</li>)}</ul></div>
      </section>
      <section><h2 className="mb-2 text-xl font-bold">6. 관측</h2>
        <Code label={`Alertmanager 알림: ${s.alert.name}`}>{s.alert.expr}</Code>
        <Code label="Loki LogQL">{s.lokiQuery}</Code></section>
      <section className="grid gap-4 md:grid-cols-2">
        <div className="min-w-0"><h2 className="mb-1 font-bold">broken.yaml</h2><Code>{readManifest(dir, 'broken.yaml')}</Code></div>
        <div className="min-w-0"><h2 className="mb-1 font-bold">fixed.yaml</h2><Code>{readManifest(dir, 'fixed.yaml')}</Code></div>
      </section>
      <nav className="flex justify-between text-sm" aria-label="시나리오 이동">
        {prev ? <Link href={`/k2/${prev.slug}/`} className="text-brand">← {prev.title}</Link> : <span />}
        {next ? <Link href={`/k2/${next.slug}/`} className="text-brand">{next.title} →</Link> : <span />}
      </nav>
    </article>
  );
}
