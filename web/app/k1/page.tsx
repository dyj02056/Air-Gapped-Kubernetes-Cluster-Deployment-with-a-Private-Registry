import fs from 'node:fs';
import path from 'node:path';
import ArchDiagram from '@/components/ArchDiagram';
import ImportFlow from '@/components/ImportFlow';
import Code from '@/components/Code';
import { METALLB_POOL } from '@/lib/k1';

export const metadata = { title: 'K-1 폐쇄망 구축 | AirGap K8s' };

export default function K1() {
  const images = fs.readFileSync(path.resolve(process.cwd(), '..', 'k1-airgap', 'bundle', 'images.txt'), 'utf8')
    .split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.trim().split(/\s+/)[0]);
  return (
    <div className="space-y-10">
      <header><h1 className="text-3xl font-extrabold">K-1 폐쇄망 클러스터 구축</h1>
        <p className="text-mute">kubeadm + containerd 3노드 · MetalLB({METALLB_POOL}) · ingress-nginx · Harbor</p></header>
      <section><h2 className="mb-3 text-xl font-bold">아키텍처</h2><div className="rounded-xl border border-line bg-card p-3"><ArchDiagram /></div></section>
      <section><h2 className="mb-3 text-xl font-bold">이미지 반입 절차 (7단계)</h2><ImportFlow /></section>
      <section>
        <h2 className="mb-3 text-xl font-bold">반입 대상 이미지 <span className="text-sm font-normal text-mute">({images.length}개)</span></h2>
        <details className="rounded-xl border border-line bg-card p-3"><summary className="cursor-pointer font-semibold">목록 펼치기</summary>
          <Code>{images.join('\n')}</Code></details>
      </section>
      <section><h2 className="mb-3 text-xl font-bold">핵심 설정</h2>
        <Code label="containerd: Harbor mirror (hosts.toml)">{`server = "https://harbor.local"\n[host."https://harbor.local"]\n  capabilities = ["pull", "resolve"]`}</Code>
        <Code label="kubeadm: 이미지 저장소를 Harbor로">{`apiVersion: kubeadm.k8s.io/v1beta4\nkind: ClusterConfiguration\nimageRepository: harbor.local/k8s`}</Code>
        <p className="text-sm text-mute">전체 절차와 기대 출력은 저장소의 <code>k1-airgap/RUNBOOK.md</code> 참고.</p></section>
    </div>
  );
}
