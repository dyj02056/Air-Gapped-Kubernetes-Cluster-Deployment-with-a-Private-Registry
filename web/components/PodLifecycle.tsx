import { STAGES } from '@/lib/visual';

/** 요청이 트래픽에 닿기까지의 7단계. failIdx 단계에 ✖ 표시. */
export default function PodLifecycle({ failIdx, compact = false }: { failIdx?: number; compact?: boolean }) {
  const w = 110, h = compact ? 64 : 84;
  return (
    <svg viewBox={`0 0 ${STAGES.length * w} ${h}`} role="img"
      aria-label={failIdx === undefined ? '파드 생애주기 7단계' : `파드 생애주기 7단계 중 ${STAGES[failIdx]} 단계에서 장애`} className="h-auto w-full">
      {STAGES.map((s, i) => {
        const bad = i === failIdx, after = failIdx !== undefined && i > failIdx;
        const fill = bad ? '#ef4444' : after ? '#94a3b8' : '#326ce5';
        const x = i * w + 6;
        return (
          <g key={s}>
            {i > 0 && <path d={`M${x - 8} ${h / 2}h10`} stroke="currentColor" strokeWidth="2" opacity=".4" />}
            <rect x={x} y={compact ? 10 : 14} width={w - 16} height={compact ? 40 : 46} rx="10" fill={fill} opacity={after ? 0.45 : 1} />
            <text x={x + (w - 16) / 2} y={compact ? 36 : 43} textAnchor="middle" fontSize={compact ? 14 : 16} fontWeight="700" fill="#fff">{bad ? '✖ ' : ''}{s}</text>
            {!compact && <text x={x + (w - 16) / 2} y={h - 8} textAnchor="middle" fontSize="12" fill="currentColor" opacity=".6">{i + 1}</text>}
          </g>
        );
      })}
    </svg>
  );
}
