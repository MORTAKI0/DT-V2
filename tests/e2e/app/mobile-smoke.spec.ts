import { test, expect } from '../fixtures';
import { openAddTaskModal, uniqueTitle } from '../helpers/app';

test.describe('mobile smoke', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('mobile auth login works', async ({ browser }) => {
    const email = process.env.E2E_EMAIL;
    const password = process.env.E2E_PASSWORD;
    test.skip(!email || !password, 'E2E credentials are required.');

    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      storageState: { cookies: [], origins: [] },
    });
    const page = await context.newPage();

    await page.goto('/auth/login');
    await page.getByLabel('Email').fill(email!);
    await page.getByLabel('Password').fill(password!);
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await context.close();
  });

  test('mobile can open quick capture and create task', async ({ page }) => {
    const title = uniqueTitle('Mobile Task');

    await page.goto('/today');
    await openAddTaskModal(page);

    const modal = page.getByTestId('add-task-modal');
    await modal.getByLabel('Task title').fill(title);
    await modal.getByRole('button', { name: 'Create task' }).click();

    await expect(modal).toBeHidden();
    await page.goto('/projects');
    await expect(page.getByRole('heading', { name: title })).toBeVisible({ timeout: 20000 });
  });

  test('mobile nav still reaches core routes', async ({ page }) => {
    await page.goto('/today');
    await page.goto('/week');
    await expect(page).toHaveURL(/\/week$/);

    await page.goto('/projects');
    await expect(page).toHaveURL(/\/projects$/);
  });
});
