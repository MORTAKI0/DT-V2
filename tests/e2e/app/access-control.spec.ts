import { test, expect } from '../fixtures';

test.describe('access control and redirects', () => {
  test('authenticated user on root lands on dashboard', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('authenticated user is redirected away from auth pages', async ({ page }) => {
    await page.goto('/auth/login');
    await expect(page).toHaveURL(/\/dashboard$/);

    await page.goto('/auth/signup');
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('authenticated user with next query on login is redirected to target', async ({ page }) => {
    await page.goto('/auth/login?next=/today');
    await expect(page).toHaveURL(/\/today$/);
  });

  test('unauthenticated user hitting protected pages is redirected with next @smoke', async ({ browser }) => {
    const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const page = await context.newPage();

    const checks: Array<{ path: string; pattern: RegExp }> = [
      { path: '/dashboard', pattern: /\/auth\/login\?next=%2Fdashboard/ },
      { path: '/today', pattern: /\/auth\/login\?next=%2Ftoday/ },
      { path: '/week', pattern: /\/auth\/login\?next=%2Fweek/ },
      { path: '/projects', pattern: /\/auth\/login\?next=%2Fprojects/ },
    ];

    for (const check of checks) {
      await page.goto(check.path);
      await expect(page).toHaveURL(check.pattern);
    }

    await context.close();
  });

  test('redirected login with next goes to originally requested page @smoke', async ({ browser }) => {
    const email = process.env.E2E_EMAIL;
    const password = process.env.E2E_PASSWORD;
    test.skip(!email || !password, 'E2E credentials are required.');

    const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const page = await context.newPage();

    await page.goto('/week');
    await expect(page).toHaveURL(/\/auth\/login\?next=%2Fweek/);

    await page.getByLabel('Email').fill(email!);
    await page.getByLabel('Password').fill(password!);
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/week$/);
    await context.close();
  });
});
