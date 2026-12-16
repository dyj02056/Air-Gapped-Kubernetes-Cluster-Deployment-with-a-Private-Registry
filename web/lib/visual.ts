import type { Category } from './scenarios';

export const STAGES = ['노드', '스케줄', '이미지', '컨테이너', '실행', 'Ready', '트래픽'] as const;

/** 장애가 터지는 단계(STAGES 인덱스) */
export const FAIL_STAGE: Record<string, number> = {
  crashloopbackoff: 4, imagepullbackoff: 2, oomkilled: 4, 'pending-insufficient-resources': 1,
  'pending-pvc-unbound': 1, 'node-notready': 0, createcontainerconfigerror: 3,
  'readiness-no-endpoints': 5, 'ingress-502-503': 6, 'evicted-node-pressure': 0,
};

export const CATEGORY_STYLE: Record<Category, { icon: string; color: string }> = {
  Pod: { icon: '📦', color: '#326ce5' },
  Node: { icon: '🖥️', color: '#7c3aed' },
  Storage: { icon: '💾', color: '#0ea5a4' },
  Network: { icon: '🌐', color: '#f59e0b' },
  Resource: { icon: '📊', color: '#ef4444' },
};

export const SEVERITY_COLOR = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' } as const;

export function countBy<T, K extends string>(items: T[], key: (t: T) => K): Record<K, number> {
  const out = {} as Record<K, number>;
  for (const i of items) out[key(i)] = (out[key(i)] ?? 0) + 1;
  return out;
}

/** "상태: 설명" 형태의 제목에서 설명만 꺼낸다(상태 중복 제거). */
export function shortTitle(title: string): string {
  const i = title.indexOf(':');
  return i >= 0 && title.slice(i + 1).trim() ? title.slice(i + 1).trim() : title;
}
