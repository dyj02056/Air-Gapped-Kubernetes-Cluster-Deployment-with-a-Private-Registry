import { loadScenarios } from '@/lib/scenarios';
import Triage from '@/components/Triage';
export const metadata = { title: '증상별 진단 | AirGap K8s' };
export default function Page() {
  return (<div className="space-y-4"><h1 className="text-3xl font-extrabold">증상별 진단 순서</h1><Triage scenarios={loadScenarios()} /></div>);
}
