import { test, expect } from '../fixtures';
import { createTaskViaModal, openManageTask, taskCard, uniqueTitle } from '../helpers/app';

test.describe('projects page', () => {
  test('projects route renders summary cards', async ({ page }) => {
    await page.goto('/projects');
    await expect(page.getByRole('heading', { name: 'Backlog and project task surface' })).toBeVisible();
    await expect(page.getByText('Backlog')).toBeVisible();
    await expect(page.getByText('Project Tasks')).toBeVisible();
  });

  test('adding unscheduled task appears in backlog', async ({ page }) => {
    const title = uniqueTitle('Project Backlog');

    await page.goto('/projects');
    const quickAdd = page.locator('form').filter({ has: page.getByPlaceholder('Plan the next project milestone') }).first();

    await quickAdd.getByLabel('Task title').fill(title);
    await quickAdd.getByRole('button', { name: 'Add task' }).click();

    await expect(page.getByRole('heading', { name: title })).toBeVisible();
  });

  test('manage task from projects can schedule and unschedule', async ({ page }) => {
    const title = uniqueTitle('Projects Manage');

    await page.goto('/projects');
    await createTaskViaModal(page, { title });
    await page.goto('/projects');

    const card = await openManageTask(page, title);
    await card.getByLabel('Scheduled date').fill(new Date().toISOString().slice(0, 10));
    await card.getByRole('button', { name: 'Save schedule' }).click();

    await expect(taskCard(page, title).getByText(/Scheduled for/)).toBeVisible();

    await taskCard(page, title).getByText('Manage task').click();
    await taskCard(page, title).getByRole('button', { name: 'Move to backlog' }).click();
    await expect(taskCard(page, title).getByText('Backlog')).toBeVisible();
  });

  test('task status change from projects updates row', async ({ page }) => {
    const title = uniqueTitle('Projects Status');

    await page.goto('/projects');
    await createTaskViaModal(page, { title });
    await page.goto('/projects');

    const card = taskCard(page, title);
    await card.getByRole('button', { name: 'Mark done' }).click();

    await expect(card.getByText('Done')).toBeVisible();
  });
});
