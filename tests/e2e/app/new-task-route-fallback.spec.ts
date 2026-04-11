import { test, expect } from '../fixtures';
import { uniqueTitle } from '../helpers/app';

test.describe('new task route fallback', () => {
  test('/tasks/new auto-opens shared modal', async ({ page }) => {
    await page.goto('/tasks/new');
    await expect(page.getByRole('heading', { name: 'Task creation now lives in the shared modal' })).toBeVisible();
    await expect(page.getByTestId('add-task-modal')).toBeVisible();
  });

  test('create from /tasks/new redirects to dashboard', async ({ page }) => {
    const title = uniqueTitle('Fallback Create');

    await page.goto('/tasks/new');
    const modal = page.getByTestId('add-task-modal');

    await modal.getByLabel('Task title').fill(title);
    await modal.getByRole('button', { name: 'Create task' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByText('Welcome back to DoItTimer')).toBeVisible();
  });
});
