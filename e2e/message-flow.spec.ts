import { test, expect } from '@playwright/test';

test('message input is visible and shows placeholder when disconnected', async ({ page }) => {
  await page.goto('/');
  const input = page.getByPlaceholder(/type a message|connecting/i);
  await expect(input).toBeVisible();
});

test('can type in message input when echo channel is open', async ({ page }) => {
  await page.goto('/');

  // Wait for echo to open (up to 10s)
  await page.waitForFunction(
    () => {
      const inputs = document.querySelectorAll('input[type="text"]');
      return Array.from(inputs).some(
        (el) => !(el as HTMLInputElement).disabled,
      );
    },
    { timeout: 10_000 },
  );

  const input = page.getByPlaceholder('Type a message…');
  await input.fill('hello world');
  await expect(input).toHaveValue('hello world');
});
