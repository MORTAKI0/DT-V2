import { expect, type Locator, type Page } from '@playwright/test';

export function uniqueTitle(prefix: string) {
  return `${prefix} ${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

export function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function nextWeekdayDateKey(offsetDays = 1) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return dateKey(date);
}

export async function openAddTaskModal(page: Page) {
  if (!(await page.getByTestId('add-task-modal').isVisible().catch(() => false))) {
    await page.keyboard.press('n');
  }
  await expect(page.getByTestId('add-task-modal')).toBeVisible();
}

export async function closeAddTaskModal(page: Page) {
  if (await page.getByTestId('add-task-modal').isVisible().catch(() => false)) {
    await page.getByRole('button', { name: 'Close add task modal' }).click();
  }
  await expect(page.getByTestId('add-task-modal')).toBeHidden();
}

export async function createTaskViaModal(
  page: Page,
  input: {
    title: string;
    estimate?: string;
    scheduledDate?: string;
    project?: string;
  },
) {
  await openAddTaskModal(page);

  const modal = page.getByTestId('add-task-modal');
  await modal.getByLabel('Task title').fill(input.title);

  if (input.estimate) {
    await modal.getByLabel('Estimate').fill(input.estimate);
  }

  if (input.scheduledDate) {
    await modal.getByLabel('Scheduled date').fill(input.scheduledDate);
  }

  if (input.project) {
    await modal.getByLabel('Project').selectOption({ label: input.project });
  }

  await modal.getByRole('button', { name: 'Create task' }).click();
  await expect(page.getByTestId('add-task-modal')).toBeHidden();
}

export function taskCard(page: Page, title: string): Locator {
  return page.locator('article').filter({ has: page.getByRole('heading', { name: title }) });
}

export async function openManageTask(page: Page, title: string) {
  const card = taskCard(page, title);
  await expect(card).toBeVisible();
  await card.getByText('Manage task').click();
  return card;
}
