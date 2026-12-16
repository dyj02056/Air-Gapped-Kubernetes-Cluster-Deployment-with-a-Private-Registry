import { describe, it, expect } from 'vitest';
import { STAGES, FAIL_STAGE, countBy, CATEGORY_STYLE } from './visual';
import { loadScenarios } from './scenarios';

describe('visual mapping', () => {
  const list = loadScenarios();
  it('every scenario has a valid failing stage', () => {
    for (const s of list) {
      expect(FAIL_STAGE[s.slug], s.slug).toBeGreaterThanOrEqual(0);
      expect(FAIL_STAGE[s.slug], s.slug).toBeLessThan(STAGES.length);
    }
  });
  it('every category has a style', () => {
    for (const s of list) expect(CATEGORY_STYLE[s.category]).toBeDefined();
  });
  it('countBy totals to input length', () => {
    const c = countBy(list, (s) => s.category);
    expect(Object.values(c).reduce((a, b) => a + b, 0)).toBe(list.length);
  });
});

import { shortTitle } from './visual';
describe('shortTitle', () => {
  it('strips the status prefix', () => expect(shortTitle('OOMKilled: 메모리 초과')).toBe('메모리 초과'));
  it('keeps titles without a colon', () => expect(shortTitle('abc')).toBe('abc'));
  it('keeps title when nothing follows the colon', () => expect(shortTitle('abc:')).toBe('abc:'));
});
