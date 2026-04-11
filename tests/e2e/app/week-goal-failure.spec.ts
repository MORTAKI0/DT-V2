import { test, expect } from '../fixtures';

test.describe('week weekly-goal failure behavior', () => {
  test('preserves weekly goal input on save failure and shows inline error', async ({ page }) => {
    await page.goto('/week');

    const textarea = page.getByRole('textbox', { name: 'Goal for this week' });
    const tooLongGoal = `Goal-${'x'.repeat(420)}`;

    await textarea.fill(tooLongGoal);
    await page.getByRole('button', { name: /Save goal|Update goal/ }).click();

    await expect(page.getByText('Weekly goal is too long.')).toBeVisible();
    await expect(textarea).toHaveValue(tooLongGoal);
    await expect(page.getByText('Weekly goal saved.')).toHaveCount(0);
  });
});
