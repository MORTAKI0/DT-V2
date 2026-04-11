import { test, expect } from '../fixtures';

test('root redirects unauthenticated user to login', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(/\/auth\/login(?:\?.*)?$/);
});
