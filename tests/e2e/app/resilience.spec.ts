import { test, expect } from '../fixtures';

test.describe('resilience', () => {
  test('core protected routes render without crash @smoke', async ({ page }) => {
    const routes = ['/dashboard', '/today', '/week', '/projects'];

    for (const route of routes) {
      await page.goto(route);
      await expect(page.getByRole('main')).toBeVisible();
    }
  });

  test.fixme('today error boundary via injected data failure', async ({ page }) => {
    await page.goto('/today');
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test.fixme('week error boundary via injected data failure', async ({ page }) => {
    await page.goto('/week');
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });

  test.fixme('projects error boundary via injected data failure', async ({ page }) => {
    await page.goto('/projects');
    await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  });
});
