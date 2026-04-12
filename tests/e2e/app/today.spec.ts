import { test, expect } from '../fixtures';
import { openManageTask, taskCard, uniqueTitle } from '../helpers/app';

test.describe('today page', () => {
  test.describe.configure({ mode: 'serial' });

  test('today route renders key sections @smoke', async ({ page }) => {
    await page.goto('/today');
    await expect(page.getByRole('heading', { name: 'Work the list' })).toBeVisible();
    await expect(page.getByText('Add a task')).toBeVisible();
  });

  test('inline quick add creates task in list @smoke', async ({ page }) => {
    const title = uniqueTitle('Today Task');

    await page.goto('/today');
    const quickAdd = page.locator('form').filter({ has: page.getByPlaceholder('Close navigation polish') }).first();

    await quickAdd.getByLabel('Task title').fill(title);
    await quickAdd.getByLabel('Estimate').fill('30m');
    await quickAdd.getByRole('button', { name: 'Add task for today' }).click();

    const card = taskCard(page, title);
    await card.scrollIntoViewIfNeeded();
    await expect(card).toBeVisible();
  });

  test('invalid estimate shows validation error', async ({ page }) => {
    await page.goto('/today');

    const quickAdd = page.locator('form').filter({ has: page.getByPlaceholder('Close navigation polish') }).first();
    await quickAdd.getByLabel('Task title').fill(uniqueTitle('Bad Estimate')); 
    await quickAdd.getByLabel('Estimate').fill('1hour30');
    await quickAdd.getByRole('button', { name: 'Add task for today' }).click();

    await expect(page.getByText('Estimate must look like "90", "45m", "2h", or "1h 30m".')).toBeVisible();
  });

  test('task status transitions todo -> in progress -> done -> reopened @smoke', async ({ page }) => {
    const title = uniqueTitle('Status Flow');
    await page.goto('/today');

    const quickAdd = page.locator('form').filter({ has: page.getByPlaceholder('Close navigation polish') }).first();
    await quickAdd.getByLabel('Task title').fill(title);
    await quickAdd.getByRole('button', { name: 'Add task for today' }).click();

    const card = taskCard(page, title);
    await card.scrollIntoViewIfNeeded();
    await expect(card).toBeVisible();
    await card.getByRole('button', { name: 'Mark in progress' }).click();
    await expect(card.getByText('In Progress')).toBeVisible();

    await card.getByRole('button', { name: 'Mark done' }).click();
    await expect(card.getByText('Done')).toBeVisible();

    await card.getByRole('button', { name: 'Reopen' }).click();
    await expect(card.getByText('To Do')).toBeVisible();
  });

  test('manage task updates title and schedule and persists after reload', async ({ page }) => {
    const title = uniqueTitle('Manage Source');
    const updated = `${title} Updated`;

    await page.goto('/today');

    const quickAdd = page.locator('form').filter({ has: page.getByPlaceholder('Close navigation polish') }).first();
    await quickAdd.getByLabel('Task title').fill(title);
    await quickAdd.getByRole('button', { name: 'Add task for today' }).click();

    const card = await openManageTask(page, title);
    await card.getByLabel('Title').fill(updated);
    await card.getByRole('button', { name: 'Update details' }).click();

    await page.reload();
    const updatedCard = taskCard(page, updated);
    await expect(updatedCard).toBeVisible();

    await updatedCard.getByText('Manage task').click();
    await updatedCard.getByRole('button', { name: 'Move to backlog' }).click();

    await expect(page.getByRole('heading', { name: updated })).toHaveCount(0);
  });

  test('delete task removes it from the list', async ({ page }) => {
    const title = uniqueTitle('Delete Me');

    await page.goto('/today');
    const quickAdd = page.locator('form').filter({ has: page.getByPlaceholder('Close navigation polish') }).first();
    await quickAdd.getByLabel('Task title').fill(title);
    await quickAdd.getByRole('button', { name: 'Add task for today' }).click();

    const card = await openManageTask(page, title);
    await card.getByRole('button', { name: 'Delete task' }).click();

    await expect(page.getByRole('heading', { name: title })).toHaveCount(0);
  });
});
