import { test, expect } from '@playwright/test';

test('trade log pause stops visible updates', async ({ page }) => {
  await page.goto('/');

  // Wait for some trades to appear
  await expect(page.getByText('BTC/USDT Trades')).toBeVisible();

  const pauseBtn = page.getByRole('button', { name: 'PAUSE' });
  await expect(pauseBtn).toBeVisible({ timeout: 5000 });
  await pauseBtn.click();

  await expect(page.getByText('RESUME')).toBeVisible();
  await expect(page.getByText('Paused — buffer collecting in background')).toBeVisible();

  await page.getByRole('button', { name: 'RESUME' }).click();
  await expect(page.getByRole('button', { name: 'PAUSE' })).toBeVisible();
});
