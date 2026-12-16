import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { parseAllDocuments } from 'yaml';
import { loadScenarios, SCENARIOS_ROOT } from './scenarios';

const K2 = path.resolve(SCENARIOS_ROOT, '..');
const parse = (p: string) => parseAllDocuments(fs.readFileSync(p, 'utf8')).map((d) => {
  expect(d.errors, p).toHaveLength(0);
  return d.toJS();
});

describe('K-2 manifests', () => {
  const dirs = fs.readdirSync(SCENARIOS_ROOT);
  it.each(dirs)('%s: broken/fixed parse and are not identical', (d) => {
    const b = parse(path.join(SCENARIOS_ROOT, d, 'broken.yaml'));
    const f = parse(path.join(SCENARIOS_ROOT, d, 'fixed.yaml'));
    expect(b.length).toBeGreaterThan(0);
    expect(JSON.stringify(b)).not.toEqual(JSON.stringify(f));
  });
  it('directory name equals id-slug', () => {
    for (const s of loadScenarios()) expect(dirs).toContain(`${s.id}-${s.slug}`);
  });
});

describe('observability', () => {
  it('all observability yaml parse', () => {
    for (const f of fs.readdirSync(path.join(K2, 'observability'))) parse(path.join(K2, 'observability', f));
  });
  it('every scenario alert exists in PrometheusRule', () => {
    const rules = JSON.stringify(parse(path.join(K2, 'observability', 'prometheus-rules.yaml')));
    for (const s of loadScenarios()) expect(rules).toContain(`"alert":"${s.alert.name}"`);
  });
  it('lokiQuery starts with a stream selector', () => {
    for (const s of loadScenarios()) expect(s.lokiQuery.trim().startsWith('{')).toBe(true);
  });
});
