import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { IMPORT_FLOW, NODES, HARBOR, METALLB_POOL } from './k1';
import { NAV } from './nav';
import { readManifest, loadScenarios } from './scenarios';

describe('k1 display data matches env.sh (no drift)', () => {
  const env = fs.readFileSync(path.resolve(process.cwd(), '..', 'k1-airgap', 'env.sh'), 'utf8');
  it('node IPs, harbor and pool', () => {
    for (const n of NODES) expect(env).toContain(n.ip);
    expect(env).toContain(HARBOR.ip);
    expect(env).toContain(METALLB_POOL);
  });
  it('import flow has 7 unique steps', () => {
    expect(IMPORT_FLOW).toHaveLength(7);
    expect(new Set(IMPORT_FLOW.map((s) => s.id)).size).toBe(7);
  });
});

describe('nav and manifests', () => {
  it('nav hrefs are unique and start with /', () => {
    expect(new Set(NAV.map((n) => n.href)).size).toBe(NAV.length);
    expect(NAV.every((n) => n.href.startsWith('/'))).toBe(true);
  });
  it('readManifest returns yaml text for each scenario', () => {
    for (const s of loadScenarios()) expect(readManifest(`${s.id}-${s.slug}`, 'broken.yaml').length).toBeGreaterThan(10);
  });
});
