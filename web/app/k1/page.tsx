import fs from 'node:fs';
import path from 'node:path';
import ArchDiagram from '@/components/ArchDiagram';
import ImportFlow from '@/components/ImportFlow';
import StatBars from '@/components/StatBars';
import { NODES, HARBOR, METALLB_POOL } from '@/lib/k1';

export const metadata = { title: 'K-1 폐쇄망 구축 | AirGap K8s' };
const COLORS = ['#326ce5', '#0ea5a4', '#f59e0b', '#7c3aed', '#ef4444', '#10b981', '#64748b'];

export default function K1() {
  const dests = fs.readFileSync(path.resolve(process.cwd(), '..', 'k1-airgap', 'bundle', 'images.txt'), 'utf8')
    .split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.trim().split(/\s+/)[1] ?? '');
  const byProject: Record<string, number> = {};
  for (const d of dests) { const p = d.split('/')[0]; byProject[p] = (byProject[p] ?? 0) + 1; }
  const rows = [...NODES.map((n) => [n.name, n.ip, n.role]), ['Harbor', HARBOR.ip, HARBOR.host], ['MetalLB', METALLB_POOL, 'VIP 풀']];
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold">K-1 폐쇄망 구축</h1>
      <section><h2 className="mb-2 text-xl font-bold">구성도</h2><div className="rounded-xl border border-line bg-card p-3"><ArchDiagram /></div></section>
      <section><h2 className="mb-2 text-xl font-bold">이미지 반입 7단계</h2><ImportFlow /></section>
      <div className="grid gap-4 md:grid-cols-2">
        <StatBars title={`반입 이미지 ${dests.length}개 (Harbor 프로젝트별)`} items={Object.entries(byProject).sort((a, b) => b[1] - a[1]).map(([k, v], i) => ({ label: k, value: v, color: COLORS[i % COLORS.length] }))} />
        <figure className="rounded-xl border border-line bg-card p-4"><figcaption className="mb-3 font-bold">주소 맵</figcaption>
          <ul className="space-y-1 text-sm">{rows.map(([n, ip, r]) => (<li key={n} className="flex items-center gap-2"><span className="w-20 font-semibold">{n}</span><code className="rounded bg-code px-2 py-0.5 text-xs text-slate-100">{ip}</code><span className="truncate text-mute">{r}</span></li>))}</ul></figure>
      </div>
      <p className="text-sm text-mute">전체 절차: <code>k1-airgap/RUNBOOK.md</code></p>
    </div>
  );
}
