import path from 'node:path';
import { test as setup, expect } from '@playwright/test';

const authFile = path.join(process.cwd(), 'playwright', '.auth', 'user.json');
const DASHBOARD_URL = /\/dashboard(?:\?.*)?$/;
const LOGIN_URL = /\/auth\/login(?:\?.*)?$/;
const MAX_AUTH_ATTEMPTS = 3;
const TRANSIENT_AUTH_ERRORS = [
  'fetch failed',
  'network',
  'timeout',
  'temporarily unavailable',
  'bad gateway',
  'internal server error',
];

setup('authenticate test user', async ({ page }) => {
  const email = process.env.E2E_EMAIL;
  const password = process.env.E2E_PASSWORD;

  if (!email || !password) {
    throw new Error('E2E_EMAIL and E2E_PASSWORD must be set for Playwright auth setup.');
  }

  for (let attempt = 1; attempt <= MAX_AUTH_ATTEMPTS; attempt += 1) {
    await page.context().clearCookies();
    await page.goto('/auth/login', { waitUntil: 'domcontentloaded' });

    if (DASHBOARD_URL.test(page.url())) {
      await page.context().storageState({ path: authFile });
      return;
    }

    await expect(page).toHaveURL(LOGIN_URL);
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill(password);
    await page.getByRole('button', { name: 'Sign in' }).click();

    const result = await Promise.race([
      page
        .waitForURL(DASHBOARD_URL, { timeout: 15_000 })
        .then(() => 'dashboard' as const)
        .catch(() => null),
      page
        .locator('[aria-live="polite"]')
        .first()
        .waitFor({ state: 'visible', timeout: 15_000 })
        .then(() => 'message' as const)
        .catch(() => null),
    ]);

    if (result === 'dashboard' || DASHBOARD_URL.test(page.url())) {
      await page.context().storageState({ path: authFile });
      return;
    }

    const message =
      (await page.locator('[aria-live="polite"]').first().textContent().catch(() => null))?.trim() ??
      'Unknown auth failure.';

    if (message.toLowerCase().includes('invalid email or password')) {
      throw new Error(`Playwright auth failed: ${message}`);
    }

    const isTransient = TRANSIENT_AUTH_ERRORS.some((needle) =>
      message.toLowerCase().includes(needle),
    );

    if (!isTransient || attempt === MAX_AUTH_ATTEMPTS) {
      throw new Error(`Playwright auth failed after ${attempt} attempt(s): ${message}`);
    }

    await page.evaluate(() => {
      window.localStorage.clear();
      window.sessionStorage.clear();
    });
    await page.waitForTimeout(1000 * attempt);
  }

  await expect(page).toHaveURL(DASHBOARD_URL);
});
