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
  const modal = page.getByTestId('add-task-modal');
  if (await modal.isVisible().catch(() => false)) {
    return;
  }

  await page.keyboard.press('n');

  if (!(await modal.isVisible().catch(() => false))) {
    const quickCaptureButton = page.getByRole('button', { name: /^New task$/ });
    if (await quickCaptureButton.isVisible().catch(() => false)) {
      await quickCaptureButton.click();
    }
  }

  if (!(await modal.isVisible().catch(() => false))) {
    await page.goto('/tasks/new');
  }

  await expect(page.getByTestId('add-task-modal')).toBeVisible({ timeout: 10000 });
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
  const startPath = new URL(page.url()).pathname;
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

  const submitButton = modal.getByRole('button', { name: 'Create task' });
  await submitButton.click();

  const savingButton = modal.getByRole('button', { name: 'Saving...' });
  await savingButton.waitFor({ state: 'hidden', timeout: 20000 }).catch(() => undefined);

  const closeResult = await Promise.race([
    page
      .getByTestId('add-task-modal')
      .waitFor({ state: 'hidden', timeout: 20000 })
      .then(() => 'hidden' as const)
      .catch(() => null),
    page
      .waitForURL(/\/dashboard(?:\?.*)?$/, { timeout: 20000 })
      .then(() => 'redirected' as const)
      .catch(() => null),
  ]);

  if (!closeResult) {
    await expect(page.getByTestId('add-task-modal')).toBeHidden({ timeout: 20000 });
  }

  if (startPath !== '/dashboard' && /\/dashboard(?:\?.*)?$/.test(page.url())) {
    await page.goto(startPath);
  }
}

export async function weekLaneDateKeys(page: Page): Promise<string[]> {
  const ids = await page.locator('[data-testid^="week-day-lane-"]').evaluateAll((elements) =>
    elements
      .map((element) => element.getAttribute('data-testid') ?? '')
      .filter(Boolean)
      .map((id) => id.replace('week-day-lane-', '')),
  );

  return ids;
}

export async function waitForWeekSyncToSettle(page: Page): Promise<void> {
  const syncingBanner = page.getByText('Syncing schedule changes...');
  await syncingBanner.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => undefined);
}

export async function dragTaskByTitle(
  page: Page,
  title: string,
  destination: Locator,
): Promise<void> {
  const handle = page.getByRole('button', { name: `Drag task ${title}` }).first();
  await handle.scrollIntoViewIfNeeded();
  await destination.scrollIntoViewIfNeeded();

  try {
    const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
    await handle.dispatchEvent('dragstart', { dataTransfer });
    await destination.dispatchEvent('dragenter', { dataTransfer });
    await destination.dispatchEvent('dragover', { dataTransfer });
    await destination.dispatchEvent('drop', { dataTransfer });
    await handle.dispatchEvent('dragend', { dataTransfer });
    await waitForWeekSyncToSettle(page);
    return;
  } catch {
    // fall back to pointer-based drag when native events do not engage drop handlers
  }

  const handleBox = await handle.boundingBox();
  const destinationBox = await destination.boundingBox();

  if (!handleBox || !destinationBox) {
    await handle.dragTo(destination);
    return;
  }

  const startX = handleBox.x + handleBox.width / 2;
  const startY = handleBox.y + handleBox.height / 2;
  const endX = destinationBox.x + destinationBox.width / 2;
  const endY = destinationBox.y + destinationBox.height / 2;

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(endX, endY, { steps: 16 });
  await page.mouse.up();
  await waitForWeekSyncToSettle(page);
}

export function taskCard(page: Page, title: string): Locator {
  return page.locator('article').filter({ has: page.getByRole('heading', { name: title }) });
}

export async function openManageTask(page: Page, title: string) {
  const card = taskCard(page, title);
  await card.scrollIntoViewIfNeeded();
  await expect(card).toBeVisible();
  await card.getByText('Manage task').click();
  return card;
}
