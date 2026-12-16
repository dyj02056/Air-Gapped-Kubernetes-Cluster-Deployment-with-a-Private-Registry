import { NODES, HARBOR, METALLB_POOL } from '@/lib/k1';
export default function ArchDiagram() {
  return (
    <svg viewBox="0 0 760 360" role="img" aria-label="폐쇄망 K8s 아키텍처: 클라이언트, MetalLB VIP, ingress-nginx, 3노드 클러스터, Harbor" className="h-auto w-full">
      <rect x="1" y="1" width="758" height="358" rx="14" fill="none" stroke="currentColor" strokeDasharray="6 5" opacity=".4" />
      <text x="16" y="24" fontSize="13" fill="currentColor" opacity=".7">폐쇄망 (외부 인터넷 차단)</text>
      <rect x="20" y="60" width="120" height="50" rx="8" fill="#64748b" /><text x="80" y="90" textAnchor="middle" fill="#fff" fontSize="13">업무 PC</text>
      <rect x="180" y="60" width="170" height="50" rx="8" fill="#f59e0b" /><text x="265" y="82" textAnchor="middle" fill="#111" fontSize="12">MetalLB VIP</text><text x="265" y="98" textAnchor="middle" fill="#111" fontSize="10">{METALLB_POOL}</text>
      <rect x="390" y="60" width="160" height="50" rx="8" fill="#10b981" /><text x="470" y="90" textAnchor="middle" fill="#052e1f" fontSize="13">ingress-nginx</text>
      <path d="M140 85h40M350 85h40" stroke="currentColor" strokeWidth="2" markerEnd="url(#a)" />
      <defs><marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor" /></marker></defs>
      {NODES.map((n, i) => (
        <g key={n.name} transform={`translate(${30 + i * 160} 160)`}>
          <rect width="145" height="90" rx="10" fill="#326ce5" />
          <text x="72" y="26" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">{n.name}</text>
          <text x="72" y="46" textAnchor="middle" fill="#dbeafe" fontSize="11">{n.role}</text>
          <text x="72" y="64" textAnchor="middle" fill="#dbeafe" fontSize="11">{n.ip}</text>
          <text x="72" y="80" textAnchor="middle" fill="#bfdbfe" fontSize="10">containerd</text>
        </g>
      ))}
      <path d="M470 110v40h-60" stroke="currentColor" strokeWidth="2" fill="none" markerEnd="url(#a)" />
      <rect x="540" y="170" width="190" height="130" rx="10" fill="#0ea5a4" />
      <text x="635" y="196" textAnchor="middle" fill="#032a2a" fontSize="14" fontWeight="700">Harbor</text>
      <text x="635" y="216" textAnchor="middle" fill="#032a2a" fontSize="11">{HARBOR.host} · {HARBOR.ip}</text>
      <text x="635" y="240" textAnchor="middle" fill="#032a2a" fontSize="11">사설 레지스트리 (TLS)</text>
      <text x="635" y="260" textAnchor="middle" fill="#032a2a" fontSize="10">project: k8s · library</text>
      <path d="M475 215H540" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" markerEnd="url(#a)" />
      <text x="508" y="208" textAnchor="middle" fontSize="10" fill="currentColor">pull</text>
      <text x="30" y="290" fontSize="12" fill="currentColor" opacity=".8">모든 이미지는 harbor.local 에서만 pull (containerd mirror · kubeadm imageRepository)</text>
      <text x="30" y="310" fontSize="12" fill="currentColor" opacity=".8">외부 → 내부 반입: 인터넷 PC → 매체 → Harbor push</text>
    </svg>
  );
}
