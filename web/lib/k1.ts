export type FlowStep = { id: string; zone: 'online' | 'media' | 'airgap'; title: string; detail: string; cmd: string };

export const IMPORT_FLOW: FlowStep[] = [
  { id: 'list', zone: 'online', title: '이미지 목록 확정', detail: 'images.txt에 필요한 모든 이미지 고정(태그 고정)', cmd: 'cat k1-airgap/bundle/images.txt' },
  { id: 'pull', zone: 'online', title: 'Pull & Save', detail: '인터넷 PC에서 pull 후 tar로 저장, sha256 목록 생성', cmd: 'bash k1-airgap/bundle/01-pull-and-save.sh' },
  { id: 'carry', zone: 'media', title: '매체 반입', detail: '승인된 USB/전송 장치로 번들 이동(보안 검사)', cmd: '# 보안 검사 · 반입 대장 기록' },
  { id: 'verify', zone: 'airgap', title: '무결성 검증', detail: 'sha256 불일치 시 즉시 중단', cmd: 'bash k1-airgap/bundle/02-verify.sh' },
  { id: 'push', zone: 'airgap', title: 'Load & Harbor Push', detail: '이미지 load → harbor.local 로 태그 후 push', cmd: 'bash k1-airgap/bundle/03-load-and-push.sh' },
  { id: 'init', zone: 'airgap', title: 'kubeadm init/join', detail: 'imageRepository를 Harbor로 지정해 3노드 구성', cmd: 'bash k1-airgap/nodes/20-kubeadm-init.sh' },
  { id: 'addons', zone: 'airgap', title: 'MetalLB · Ingress', detail: 'VIP 풀 할당, ingress-nginx가 LoadBalancer IP 획득', cmd: 'kubectl apply -f k1-airgap/addons/metallb-config.yaml' },
];

export const NODES = [
  { name: 'cp1', role: 'control-plane', ip: '10.10.10.11' },
  { name: 'w1', role: 'worker', ip: '10.10.10.12' },
  { name: 'w2', role: 'worker', ip: '10.10.10.13' },
];
export const HARBOR = { host: 'harbor.local', ip: '10.10.10.5' };
export const METALLB_POOL = '10.10.10.200-10.10.10.220';
