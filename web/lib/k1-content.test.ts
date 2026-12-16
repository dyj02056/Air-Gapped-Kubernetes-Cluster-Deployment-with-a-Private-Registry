import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parseAllDocuments } from 'yaml';

const K1 = path.resolve(process.cwd(), '..', 'k1-airgap');
const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = walk(K1);

describe('K-1 package', () => {
  it('all .sh pass bash -n', () => {
    for (const f of files.filter((x) => x.endsWith('.sh'))) {
      expect(() => execFileSync('bash', ['-n', f.replace(/\\/g, '/')]), f).not.toThrow();
    }
  });
  it('all yaml parse', () => {
    for (const f of files.filter((x) => /\.ya?ml$/.test(x))) {
      for (const d of parseAllDocuments(fs.readFileSync(f, 'utf8'))) expect(d.errors, f).toHaveLength(0);
    }
  });
  it('nodes/ and addons/ have no internet downloads', () => {
    const bad = /\b(curl|wget)\b|apt-get update|helm repo add|https?:\/\/(?!harbor\.local)(?!localhost)(?!127\.)(?!10\.)/;
    for (const f of files.filter((x) => /[\\/](nodes|addons)[\\/]/.test(x) && /\.(sh|ya?ml)$/.test(x))) {
      const txt = fs.readFileSync(f, 'utf8').split('\n').filter((l) => !l.trim().startsWith('#')).join('\n');
      expect(txt, f).not.toMatch(bad);
    }
  });
  it('images.txt has entries and RUNBOOK exists', () => {
    const imgs = fs.readFileSync(path.join(K1, 'bundle', 'images.txt'), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#'));
    expect(imgs.length).toBeGreaterThan(10);
    expect(fs.existsSync(path.join(K1, 'RUNBOOK.md'))).toBe(true);
  });
});
