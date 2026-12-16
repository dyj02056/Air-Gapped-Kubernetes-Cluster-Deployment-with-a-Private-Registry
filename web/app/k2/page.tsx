import { loadScenarios } from '@/lib/scenarios';
import ScenarioGrid from '@/components/ScenarioGrid';
import PodLifecycle from '@/components/PodLifecycle';
import StatBars from '@/components/StatBars';
import { countBy, CATEGORY_STYLE, SEVERITY_COLOR } from '@/lib/visual';
export const metadata = { title: 'K-2 장애 10종 | AirGap K8s' };
export default function K2() {
  const list = loadScenarios();
  const cat = countBy(list, (s) => s.category);
  const sev = countBy(list, (s) => s.severity);
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold">K-2 장애 10종</h1>
      <section aria-label="요청 경로"><h2 className="mb-2 font-bold">장애는 이 7단계 어딘가에서 난다</h2><div className="rounded-xl border border-line bg-card p-3"><PodLifecycle /></div></section>
      <div className="grid gap-4 md:grid-cols-2">
        <StatBars title="분류별" items={Object.entries(cat).map(([k, v]) => ({ label: `${CATEGORY_STYLE[k as keyof typeof CATEGORY_STYLE].icon} ${k}`, value: v, color: CATEGORY_STYLE[k as keyof typeof CATEGORY_STYLE].color }))} />
        <StatBars title="심각도별" items={(['high', 'medium', 'low'] as const).filter((k) => sev[k]).map((k) => ({ label: { high: '높음', medium: '중간', low: '낮음' }[k], value: sev[k], color: SEVERITY_COLOR[k] }))} />
      </div>
      <ScenarioGrid scenarios={list} />
    </div>
  );
}
