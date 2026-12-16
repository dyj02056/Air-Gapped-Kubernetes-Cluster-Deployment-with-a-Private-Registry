export type FlowStep = { id: string; zone: 'online' | 'media' | 'airgap'; title: string; cmd: string };

export const IMPORT_FLOW: FlowStep[] = [
  { id: 'list', zone: 'online', title: '이미지 목록 확정', cmd: 'cat k1-airgap/bundle/images.txt' },
  { id: 'pull', zone: 'online', title: 'Pull & Save', cmd: 'bash k1-airgap/bundle/01-pull-and-save.sh' },
  { id: 'carry', zone: 'media', title: '매체 반입', cmd: '# 보안 검사 · 반입 대장 기록' },
  { id: 'verify', zone: 'airgap', title: '무결성 검증', cmd: 'bash k1-airgap/bundle/02-verify.sh' },
  { id: 'push', zone: 'airgap', title: 'Load & Harbor Push', cmd: 'bash k1-airgap/bundle/03-load-and-push.sh' },
  { id: 'init', zone: 'airgap', title: 'kubeadm init/join', cmd: 'bash k1-airgap/nodes/20-kubeadm-init.sh' },
  { id: 'addons', zone: 'airgap', title: 'MetalLB · Ingress', cmd: 'kubectl apply -f k1-airgap/addons/metallb-config.yaml' },
];

export const NODES = [
  { name: 'cp1', role: 'control-plane', ip: '10.10.10.11' },
  { name: 'w1', role: 'worker', ip: '10.10.10.12' },
  { name: 'w2', role: 'worker', ip: '10.10.10.13' },
];
export const HARBOR = { host: 'harbor.local', ip: '10.10.10.5' };
export const METALLB_POOL = '10.10.10.200-10.10.10.220';
