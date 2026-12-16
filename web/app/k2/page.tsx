import Link from 'next/link';
import { loadScenarios } from '@/lib/scenarios';
import { SeverityBadge, Pill } from '@/components/Badge';
export const metadata = { title: 'K-2 장애 10종 | AirGap K8s' };
export default function K2() {
  const list = loadScenarios();
  return (
    <div className="space-y-6">
      <header><h1 className="text-3xl font-extrabold">K-2 장애 10종 트러블슈팅 플레이북</h1>
        <p className="text-mute">공통 진단 순서: <b>상태 확인 → describe/events → 로그(--previous) → 리소스(top) → 노드</b></p></header>
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((s) => (
          <Link key={s.id} href={`/k2/${s.slug}/`} className="block rounded-xl border border-line bg-card p-5 hover:border-brand">
            <div className="flex items-center justify-between"><span className="text-2xl font-black text-brand">#{s.id}</span><SeverityBadge severity={s.severity} /></div>
            <h2 className="mt-1 text-lg font-bold">{s.title}</h2>
            <p className="my-2 text-sm text-mute">{s.symptom}</p>
            <div className="flex gap-2"><Pill>{s.category}</Pill><Pill>{s.status}</Pill></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
