import { test, expect } from '@playwright/test';

test('connection bar renders all three feeds', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('CoinCap', { exact: true })).toBeVisible();
  await expect(page.getByText('Binance', { exact: true })).toBeVisible();
  await expect(page.getByText('Echo', { exact: true })).toBeVisible();
});

test('at least one feed opens within 10s', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('OPEN').first()).toBeVisible({ timeout: 10_000 });
});
