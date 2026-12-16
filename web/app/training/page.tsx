import { loadScenarios } from '@/lib/scenarios';
import PodLifecycle from '@/components/PodLifecycle';
import { FAIL_STAGE, CATEGORY_STYLE } from '@/lib/visual';
export const metadata = { title: '교육 자료(인쇄용) | AirGap K8s' };
export default function Training() {
  const list = loadScenarios();
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><h1 className="text-3xl font-extrabold">교육 자료</h1><span className="no-print text-sm text-mute">Ctrl+P → PDF</span></div>
      <section><h2 className="mb-2 font-bold">공통 진단 순서</h2>
        <ol className="grid grid-cols-2 gap-2 text-center text-sm sm:grid-cols-5">{['상태 get', 'describe', 'logs --previous', 'top / PromQL', '노드 · 네트워크'].map((t, i) => (<li key={t} className="rounded-xl bg-brand p-3 font-semibold text-white"><div className="text-xs opacity-80">{i + 1}</div>{t}</li>))}</ol></section>
      <div className="overflow-x-auto"><table className="w-full border-collapse text-left text-sm">
        <thead><tr className="border-b border-line"><th className="p-2">#</th><th className="p-2">증상</th><th className="p-2">첫 명령</th></tr></thead>
        <tbody>{list.map((s) => (<tr key={s.id} className="border-b border-line align-top"><td className="p-2">{CATEGORY_STYLE[s.category].icon} {s.id}</td><td className="p-2 font-semibold">{s.status}</td><td className="p-2"><code className="break-all text-xs">{s.diagnose[0].command}</code></td></tr>))}</tbody></table></div>
      {list.map((s) => (
        <section key={s.id} className="print-break">
          <h2 className="text-lg font-bold">#{s.id} {s.title}</h2>
          <PodLifecycle failIdx={FAIL_STAGE[s.slug]} compact />
          <ol className="list-decimal pl-5 text-sm">{s.diagnose.map((d, i) => <li key={i}><b>{d.step}</b> <code className="break-all text-xs">{d.command}</code></li>)}</ol>
        </section>
      ))}
    </div>
  );
}
