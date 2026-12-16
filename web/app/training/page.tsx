import { loadScenarios } from '@/lib/scenarios';
export const metadata = { title: '교육 자료(인쇄용) | AirGap K8s' };
export default function Training() {
  const list = loadScenarios();
  return (
    <div className="space-y-6">
      <div className="no-print flex items-center justify-between"><h1 className="text-3xl font-extrabold">고객 교육 자료</h1><span className="text-sm text-mute">Ctrl+P 로 인쇄 / PDF 저장</span></div>
      <h1 className="hidden print:block text-2xl font-bold">K8s 장애 진단 교육 자료</h1>
      <div className="overflow-x-auto"><table className="w-full border-collapse text-left text-sm">
        <caption className="mb-2 text-left font-semibold">장애 10종 요약</caption>
        <thead><tr className="border-b border-line"><th className="p-2">#</th><th className="p-2">증상</th><th className="p-2">원인</th><th className="p-2">첫 명령</th></tr></thead>
        <tbody>{list.map((s) => (<tr key={s.id} className="border-b border-line align-top"><td className="p-2">{s.id}</td><td className="p-2">{s.status}</td><td className="min-w-48 p-2">{s.rootCause}</td><td className="p-2"><code className="break-all">{s.diagnose[0].command}</code></td></tr>))}</tbody>
      </table></div>
      {list.map((s) => (
        <section key={s.id} className="print-break">
          <h2 className="text-xl font-bold">#{s.id} {s.title}</h2><p className="text-mute">{s.symptom}</p>
          <ol className="list-decimal pl-5">{s.diagnose.map((d, i) => <li key={i}><b>{d.step}</b> — <code className="break-all">{d.command}</code> <span className="text-mute">({d.look})</span></li>)}</ol>
          <p className="mt-1"><b>해결:</b> {s.fix.join(' / ')}</p>
        </section>
      ))}
    </div>
  );
}
