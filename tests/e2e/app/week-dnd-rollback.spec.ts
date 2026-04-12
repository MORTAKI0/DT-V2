import { test, expect } from '../fixtures';
import { dragTaskByTitle } from '../helpers/app';

test.describe('week drag rollback behavior', () => {
  test('rolls back optimistic drag move when scheduling persist fails', async ({ page }) => {
    await page.goto('/week');

    const backlogPanel = page.getByTestId('week-backlog-panel');
    const dayLanes = page.locator('[data-testid^="week-day-lane-"]');
    const targetLane = dayLanes.first();
    const sourceDragHandle = backlogPanel.getByRole('button', { name: /^Drag task / }).first();
    await expect(sourceDragHandle).toBeVisible({ timeout: 20000 });
    const dragLabel = await sourceDragHandle.getAttribute('aria-label');
    const title = dragLabel?.replace(/^Drag task\s+/, '').trim();
    expect(title).toBeTruthy();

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

    await dragTaskByTitle(page, title!, targetLane);

    expect(interceptedPost).toBeTruthy();
    await expect(backlogPanel.getByRole('heading', { name: title! })).toBeVisible({ timeout: 20000 });
    await expect(targetLane.getByRole('heading', { name: title! })).toHaveCount(0);

    await page.unroute('**/week');
  });
});
