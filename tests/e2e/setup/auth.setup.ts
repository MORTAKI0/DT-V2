import path from 'node:path';
import { test as setup, expect } from '@playwright/test';

const authFile = path.join(process.cwd(), 'playwright', '.auth', 'user.json');

setup('authenticate test user', async ({ page }) => {
  const email = process.env.E2E_EMAIL;
  const password = process.env.E2E_PASSWORD;

  if (!email || !password) {
    throw new Error('E2E_EMAIL and E2E_PASSWORD must be set for Playwright auth setup.');
  }

  await page.goto('/auth/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(/\/dashboard(?:\?.*)?$/);
  await page.context().storageState({ path: authFile });
});
