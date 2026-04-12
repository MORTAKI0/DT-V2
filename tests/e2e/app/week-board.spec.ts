import { test, expect } from '../fixtures';
import type { Page } from '@playwright/test';
import {
  dragTaskByTitle,
  uniqueTitle
} from '../helpers/app';

async function setWeeklyGoalText(page: Page, value: string) {
  const textarea = page.getByRole('textbox', { name: 'Goal for this week' });
  await textarea.click();
  await page.keyboard.press('Control+A');
  await textarea.fill(value);
  await expect(textarea).toHaveValue(value);
}

test.describe('week board', () => {
  test.use({ viewport: { width: 1365, height: 900 } });

  test('week route renders board and backlog @smoke', async ({ page }) => {
    await page.goto('/week');
    await expect(page.getByText('Monday through Sunday planning lanes')).toBeVisible();
    await expect(page.getByTestId('week-backlog-panel')).toBeVisible();
  });

  test('drag task from backlog into a day lane @smoke', async ({ page }) => {
    await page.goto('/week');
    const backlogPanel = page.getByTestId('week-backlog-panel');
    const sourceDragHandle = backlogPanel.getByRole('button', { name: /^Drag task / }).first();
    await expect(sourceDragHandle).toBeVisible({ timeout: 20000 });
    const dragLabel = await sourceDragHandle.getAttribute('aria-label');
    const title = dragLabel?.replace(/^Drag task\s+/, '').trim();
    expect(title).toBeTruthy();
    const backlogTask = backlogPanel.getByRole('heading', { name: title! });
    const backlogCountBefore = await backlogPanel.getByRole('heading').count();

    const lane = page.locator('[data-testid^="week-day-lane-"]').first();
    const laneCountBefore = await lane.getByRole('heading').count();
    await dragTaskByTitle(page, title!, lane);

    await expect(lane.getByRole('heading', { name: title! })).toBeVisible();
    await expect(backlogTask).toHaveCount(0);
    await expect(backlogPanel.getByRole('heading')).toHaveCount(backlogCountBefore - 1);
    await expect(lane.getByRole('heading')).toHaveCount(laneCountBefore + 1);
  });

  test('drag scheduled task back to backlog', async ({ page }) => {
    await page.goto('/week');
    const dayLanes = page.locator('[data-testid^="week-day-lane-"]');
    const sourceLane = dayLanes.filter({ has: page.getByRole('button', { name: /^Drag task / }) }).first();
    const sourceDragHandle = sourceLane.getByRole('button', { name: /^Drag task / }).first();
    await expect(sourceDragHandle).toBeVisible({ timeout: 20000 });
    const dragLabel = await sourceDragHandle.getAttribute('aria-label');
    const title = dragLabel?.replace(/^Drag task\s+/, '').trim();
    expect(title).toBeTruthy();
    const sourceCountBefore = await sourceLane.getByRole('heading').count();

    const backlogPanel = page.getByTestId('week-backlog-panel');
    const backlogCountBefore = await backlogPanel.getByRole('heading').count();
    await dragTaskByTitle(page, title!, backlogPanel);

    await expect(backlogPanel.getByRole('heading', { name: title! })).toBeVisible();
    await expect(sourceLane.getByRole('heading', { name: title! })).toHaveCount(0);
    await expect(backlogPanel.getByRole('heading')).toHaveCount(backlogCountBefore + 1);
    await expect(sourceLane.getByRole('heading')).toHaveCount(sourceCountBefore - 1);
  });

  test('drag task from one day lane to another day lane', async ({ page }) => {
    await page.goto('/week');
    const dayLanes = page.locator('[data-testid^="week-day-lane-"]');
    const sourceLane = dayLanes.filter({ has: page.getByRole('button', { name: /^Drag task / }) }).first();
    const sourceDragHandle = sourceLane.getByRole('button', { name: /^Drag task / }).first();
    await expect(sourceDragHandle).toBeVisible({ timeout: 20000 });
    const dragLabel = await sourceDragHandle.getAttribute('aria-label');
    const title = dragLabel?.replace(/^Drag task\s+/, '').trim();
    expect(title).toBeTruthy();
    const sourceCountBefore = await sourceLane.getByRole('heading').count();

    const targetLane = dayLanes.nth(1);
    const targetCountBefore = await targetLane.getByRole('heading').count();
    await dragTaskByTitle(page, title!, targetLane);

    await expect(targetLane.getByRole('heading', { name: title! })).toBeVisible();
    await expect(sourceLane.getByRole('heading', { name: title! })).toHaveCount(0);
    await expect(sourceLane.getByRole('heading')).toHaveCount(sourceCountBefore - 1);
    await expect(targetLane.getByRole('heading')).toHaveCount(targetCountBefore + 1);
  });

  test('weekly goal save and update persists @smoke', async ({ page }) => {
    const first = uniqueTitle('Goal A');
    const second = uniqueTitle('Goal B');

    await page.goto('/week');

    const textarea = page.getByRole('textbox', { name: 'Goal for this week' });
    await setWeeklyGoalText(page, first);
    await page.getByRole('button', { name: /Save goal|Update goal/ }).click();
    await expect(page.getByText('Weekly goal saved.')).toBeVisible({ timeout: 20000 });

    await page.goto('/week', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(textarea).toHaveValue(first);

    await setWeeklyGoalText(page, second);
    await page.getByRole('button', { name: 'Update goal' }).click();
    await expect(page.getByText('Weekly goal saved.')).toBeVisible({ timeout: 20000 });

    await page.goto('/week', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await expect(textarea).toHaveValue(second);
  });

  test('weekly goal empty submit shows validation error', async ({ page }) => {
    await page.goto('/week');

    const goal = uniqueTitle('Goal Validation');
    await setWeeklyGoalText(page, goal);
    await page.getByRole('button', { name: /Save goal|Update goal/ }).click();
    await expect(page.getByText('Weekly goal saved.')).toBeVisible({ timeout: 20000 });

    await setWeeklyGoalText(page, '');
    await page.getByRole('button', { name: /Save goal|Update goal/ }).click();

    await expect(page.getByRole('textbox', { name: 'Goal for this week' })).toHaveValue(goal);
  });

  test('week board task actions still work from cards', async ({ page }) => {
    await page.goto('/week');
    const taskCard = page.getByTestId('week-backlog-panel').locator('article').first();
    await expect(taskCard).toBeVisible({ timeout: 20000 });
    const title = (await taskCard.getByRole('heading').first().textContent())?.trim();
    expect(title).toBeTruthy();

    await taskCard.getByText('Manage task').click();
    const manageDialog = page.getByRole('dialog', { name: `Manage task: ${title}` });
    await expect(manageDialog).toBeVisible({ timeout: 10000 });
    await manageDialog.getByRole('button', { name: 'Close manage task' }).click();
    await expect(manageDialog).toBeHidden();
  });
});
