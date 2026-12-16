import { test, expect } from '@playwright/test';

test('home shows 10 scenarios and navigates to detail', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('폐쇄망');
  await expect(page.locator('a[href^="/k2/"][href$="/"]').filter({ hasText: '#' })).toHaveCount(10);
  await page.locator('a[href="/k2/crashloopbackoff/"]').first().click();
  await expect(page.getByRole('heading', { name: '2. 진단 순서' })).toBeVisible();
});

test('triage: choosing a status reveals diagnose steps', async ({ page }) => {
  await page.goto('/triage/');
  await page.getByRole('button', { name: 'CrashLoopBackOff' }).click();
  await expect(page.getByText('상세 보기')).toBeVisible();
});

test('k1 page shows import flow with 7 steps', async ({ page }) => {
  await page.goto('/k1/');
  await expect(page.locator('ol > li')).toHaveCount(7);
});

for (const path of ['/', '/k1/', '/k2/', '/k2/oomkilled/', '/triage/', '/training/']) {
  test(`mobile no horizontal overflow ${path}`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
}
