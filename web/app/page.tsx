import Link from 'next/link';
import { loadScenarios } from '@/lib/scenarios';
import ArchDiagram from '@/components/ArchDiagram';
import PodLifecycle from '@/components/PodLifecycle';
import { CATEGORY_STYLE, SEVERITY_COLOR } from '@/lib/visual';

export default function Home() {
  const list = loadScenarios();
  const stats = [['🖥️', '3', '노드'], ['🏷️', '1', 'Harbor'], ['⚠️', String(list.length), '장애'], ['🔌', '0', '외부망 의존']];
  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-br from-[#326ce5] to-[#1b2a6b] p-6 text-white md:p-8">
        <h1 className="text-3xl font-extrabold md:text-4xl">폐쇄망 K8s: 구축 → 장애 진단</h1>
        <p className="mt-2 text-blue-100">kubeadm · containerd · MetalLB · Ingress · Harbor</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/k1/" className="rounded-lg bg-white px-4 py-2 font-semibold text-[#1b2a6b]">K-1 구축</Link>
          <Link href="/k2/" className="rounded-lg border border-white/60 px-4 py-2 font-semibold">K-2 장애 10종</Link>
          <Link href="/triage/" className="rounded-lg border border-white/60 px-4 py-2 font-semibold">증상별 진단</Link>
        </div>
      </section>
      <section aria-label="요약 지표" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(([i, n, l]) => (<div key={l} className="rounded-xl border border-line bg-card p-3 text-center"><div className="text-2xl" aria-hidden>{i}</div><div className="text-3xl font-extrabold text-brand">{n}</div><div className="text-sm text-mute">{l}</div></div>))}
      </section>
      <section><h2 className="mb-2 text-xl font-bold">K-1 구성도</h2><div className="rounded-xl border border-line bg-card p-3"><ArchDiagram /></div></section>
      <section><h2 className="mb-2 text-xl font-bold">K-2 장애는 어느 단계?</h2>
        <div className="rounded-xl border border-line bg-card p-3"><PodLifecycle /></div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {list.map((s) => (
            <Link key={s.id} href={`/k2/${s.slug}/`} className="rounded-xl border border-line bg-card p-3 hover:border-brand" style={{ borderTop: `4px solid ${SEVERITY_COLOR[s.severity]}` }}>
              <div className="text-xl" aria-hidden>{CATEGORY_STYLE[s.category].icon}</div>
              <div className="text-xs text-mute">#{s.id}</div>
              <div className="break-all text-sm font-semibold leading-tight">{s.status}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
