import fs from 'node:fs';
import path from 'node:path';

export type Severity = 'high' | 'medium' | 'low';
export type Category = 'Pod' | 'Node' | 'Storage' | 'Network' | 'Resource';
export type DiagnoseStep = { step: string; command: string; look: string };
export type Scenario = {
  id: string; slug: string; title: string; severity: Severity; category: Category;
  status: string; symptom: string; reproduce: string[]; diagnose: DiagnoseStep[];
  rootCause: string; fix: string[]; prevent: string[];
  alert: { name: string; expr: string }; lokiQuery: string;
};

const SEVERITIES = ['high', 'medium', 'low'];
const CATEGORIES = ['Pod', 'Node', 'Storage', 'Network', 'Resource'];

function str(o: Record<string, unknown>, k: string): string {
  const v = o[k];
  if (typeof v !== 'string' || !v) throw new Error(`scenario field "${k}" must be a non-empty string`);
  return v;
}
function strArr(o: Record<string, unknown>, k: string): string[] {
  const v = o[k];
  if (!Array.isArray(v) || v.length === 0 || v.some((x) => typeof x !== 'string'))
    throw new Error(`scenario field "${k}" must be a non-empty string array`);
  return v as string[];
}

export function validateScenario(x: unknown): Scenario {
  if (!x || typeof x !== 'object') throw new Error('scenario must be an object');
  const o = x as Record<string, unknown>;
  const severity = str(o, 'severity');
  if (!SEVERITIES.includes(severity)) throw new Error(`invalid severity "${severity}"`);
  const category = str(o, 'category');
  if (!CATEGORIES.includes(category)) throw new Error(`invalid category "${category}"`);
  const d = o.diagnose;
  if (!Array.isArray(d) || d.length < 3) throw new Error('diagnose must have at least 3 steps');
  const diagnose = d.map((s) => {
    const r = s as Record<string, unknown>;
    return { step: str(r, 'step'), command: str(r, 'command'), look: str(r, 'look') };
  });
  const a = o.alert as Record<string, unknown> | undefined;
  if (!a || typeof a !== 'object') throw new Error('alert is required');
  return {
    id: str(o, 'id'), slug: str(o, 'slug'), title: str(o, 'title'),
    severity: severity as Severity, category: category as Category,
    status: str(o, 'status'), symptom: str(o, 'symptom'), reproduce: strArr(o, 'reproduce'),
    diagnose, rootCause: str(o, 'rootCause'), fix: strArr(o, 'fix'), prevent: strArr(o, 'prevent'),
    alert: { name: str(a, 'name'), expr: str(a, 'expr') }, lokiQuery: str(o, 'lokiQuery'),
  };
}

export const SCENARIOS_ROOT = path.resolve(process.cwd(), '..', 'k2-playbook', 'scenarios');

export function loadScenarios(root: string = SCENARIOS_ROOT): Scenario[] {
  const dirs = fs.readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
  return dirs
    .map((dir) => validateScenario(JSON.parse(fs.readFileSync(path.join(root, dir, 'scenario.json'), 'utf8'))))
    .sort((a, b) => a.id.localeCompare(b.id));
}

export function readManifest(slugDir: string, file: 'broken.yaml' | 'fixed.yaml', root: string = SCENARIOS_ROOT): string {
  return fs.readFileSync(path.join(root, slugDir, file), 'utf8');
}
