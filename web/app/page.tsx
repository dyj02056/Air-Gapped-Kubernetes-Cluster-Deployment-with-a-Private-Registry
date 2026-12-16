import Link from 'next/link';
import { loadScenarios } from '@/lib/scenarios';
import ArchDiagram from '@/components/ArchDiagram';
import { SeverityBadge } from '@/components/Badge';

export default function Home() {
  const list = loadScenarios();
  const stats = [['3', '노드 (cp1 + w2)'], ['1', '사설 레지스트리 Harbor'], [String(list.length), '장애 시나리오'], ['0', '외부망 의존']];
  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-gradient-to-br from-[#326ce5] to-[#1b2a6b] p-8 text-white">
        <h1 className="text-3xl font-extrabold md:text-4xl">폐쇄망 쿠버네티스, 구축부터 장애 진단까지</h1>
        <p className="mt-3 max-w-2xl text-blue-100">kubeadm · containerd · MetalLB · Ingress · Harbor 로 외부망 없이 클러스터를 만들고, 현장에서 가장 자주 만나는 장애 10종을 같은 순서로 진단합니다.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/k1/" className="rounded-lg bg-white px-4 py-2 font-semibold text-[#1b2a6b]">K-1 구축 가이드</Link>
          <Link href="/k2/" className="rounded-lg border border-white/60 px-4 py-2 font-semibold">K-2 장애 10종</Link>
        </div>
      </section>
      <section aria-label="요약 지표" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {stats.map(([n, l]) => (<div key={l} className="rounded-xl border border-line bg-card p-4 text-center"><div className="text-3xl font-extrabold text-brand">{n}</div><div className="text-sm text-mute">{l}</div></div>))}
      </section>
      <section><h2 className="mb-3 text-xl font-bold">클러스터 구성도</h2><div className="rounded-xl border border-line bg-card p-3"><ArchDiagram /></div></section>
      <section>
        <h2 className="mb-3 text-xl font-bold">장애 10종 한눈에</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {list.map((s) => (
            <Link key={s.id} href={`/k2/${s.slug}/`} className="rounded-xl border border-line bg-card p-3 hover:border-brand">
              <div className="text-xs text-mute">#{s.id} · {s.category}</div>
              <div className="font-semibold">{s.status}</div>
              <div className="mt-1"><SeverityBadge severity={s.severity} /></div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
