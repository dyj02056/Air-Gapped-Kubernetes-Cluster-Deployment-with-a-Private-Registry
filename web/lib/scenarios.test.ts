import { describe, it, expect } from 'vitest';
import { loadScenarios, validateScenario } from './scenarios';

const base = {
  id: '01', slug: 'x', title: 't', severity: 'high', category: 'Pod', status: 'S',
  symptom: 's', reproduce: ['a'], rootCause: 'r', fix: ['f'], prevent: ['p'],
  alert: { name: 'A', expr: 'up' }, lokiQuery: '{a="b"}',
  diagnose: [1, 2, 3].map((i) => ({ step: `s${i}`, command: 'c', look: 'l' })),
};

describe('validateScenario', () => {
  it('accepts a valid scenario', () => {
    expect(validateScenario(base).slug).toBe('x');
  });
  it('throws on missing field', () => {
    const { rootCause: _r, ...bad } = base;
    expect(() => validateScenario(bad)).toThrow(/rootCause/);
  });
  it('throws on bad severity', () => {
    expect(() => validateScenario({ ...base, severity: 'x' })).toThrow(/severity/);
  });
  it('throws when diagnose has fewer than 3 steps', () => {
    expect(() => validateScenario({ ...base, diagnose: base.diagnose.slice(0, 2) })).toThrow(/diagnose/);
  });
});

describe('loadScenarios (real content)', () => {
  const list = loadScenarios();
  it('loads exactly 10 scenarios', () => expect(list).toHaveLength(10));
  it('has unique ids and slugs', () => {
    expect(new Set(list.map((s) => s.id)).size).toBe(10);
    expect(new Set(list.map((s) => s.slug)).size).toBe(10);
  });
  it('is sorted by id', () => {
    expect(list.map((s) => s.id)).toEqual([...list.map((s) => s.id)].sort());
  });
});
