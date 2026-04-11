import { test, expect } from '../fixtures';
import { createTaskViaModal, uniqueTitle } from '../helpers/app';

test.describe('week drag rollback behavior', () => {
  test('rolls back optimistic drag move when scheduling persist fails', async ({ page }) => {
    const title = uniqueTitle('DnD Rollback');

    await page.goto('/week');
    await createTaskViaModal(page, { title });
    await page.goto('/week');

    const backlogPanel = page.getByTestId('week-backlog-panel');
    const dayLanes = page.locator('[data-testid^="week-day-lane-"]');
    const targetLane = dayLanes.first();

    await expect(backlogPanel.getByRole('heading', { name: title })).toBeVisible();

    let interceptedPost = false;
    await page.route('**/week', async (route) => {
      if (!interceptedPost && route.request().method() === 'POST') {
        interceptedPost = true;

        // Hold the response so optimistic UI is visible before rollback.
        await new Promise((resolve) => setTimeout(resolve, 1200));
        await route.fulfill({
          status: 500,
          contentType: 'text/plain',
          body: 'forced scheduling failure',
        });
        return;
      }

      await route.continue();
    });

    const handle = page.getByRole('button', { name: `Drag task ${title}` }).first();
    await handle.dragTo(targetLane);

    await expect(targetLane.getByRole('heading', { name: title })).toBeVisible();
    await expect(page.getByText('Syncing schedule changes...')).toBeVisible();

    await expect(backlogPanel.getByRole('heading', { name: title })).toBeVisible();
    await expect(targetLane.getByRole('heading', { name: title })).toHaveCount(0);
    await expect(page.getByText(/Could not move the task|failed/i)).toBeVisible();

    await page.unroute('**/week');
  });
});
