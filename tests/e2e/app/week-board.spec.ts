import { test, expect } from '../fixtures';
import {
  createTaskViaModal,
  nextWeekdayDateKey,
  openManageTask,
  taskCard,
  uniqueTitle,
} from '../helpers/app';

test.describe('week board', () => {
  test('week route renders board and backlog @smoke', async ({ page }) => {
    await page.goto('/week');
    await expect(page.getByText('Monday through Sunday planning lanes')).toBeVisible();
    await expect(page.getByTestId('week-backlog-panel')).toBeVisible();
  });

  test('drag task from backlog into a day lane @smoke', async ({ page }) => {
    const title = uniqueTitle('DnD Backlog');
    const targetDate = nextWeekdayDateKey(1);

    await page.goto('/week');
    await createTaskViaModal(page, { title });
    await page.goto('/week');

    const handle = page.getByRole('button', { name: `Drag task ${title}` }).first();
    const lane = page.getByTestId(`week-day-lane-${targetDate}`);
    await handle.dragTo(lane);

    await expect(page.getByTestId(`week-day-lane-${targetDate}`).getByRole('heading', { name: title })).toBeVisible();
  });

  test('drag scheduled task back to backlog', async ({ page }) => {
    const title = uniqueTitle('DnD Scheduled');
    const targetDate = nextWeekdayDateKey(1);

    await page.goto('/week');
    await createTaskViaModal(page, { title, scheduledDate: targetDate });
    await page.goto('/week');

    const handle = page.getByRole('button', { name: `Drag task ${title}` }).first();
    await handle.dragTo(page.getByTestId('week-backlog-panel'));

    await expect(page.getByTestId('week-backlog-panel').getByRole('heading', { name: title })).toBeVisible();
  });

  test('drag task from one day lane to another day lane', async ({ page }) => {
    const title = uniqueTitle('DnD Lane Move');
    const sourceDate = nextWeekdayDateKey(1);
    const targetDate = nextWeekdayDateKey(2);

    await page.goto('/week');
    await createTaskViaModal(page, { title, scheduledDate: sourceDate });
    await page.goto('/week');

    const handle = page.getByRole('button', { name: `Drag task ${title}` }).first();
    await handle.dragTo(page.getByTestId(`week-day-lane-${targetDate}`));

    await expect(
      page
        .getByTestId(`week-day-lane-${targetDate}`)
        .getByRole('heading', { name: title }),
    ).toBeVisible();
  });

  test('weekly goal save and update persists @smoke', async ({ page }) => {
    const first = uniqueTitle('Goal A');
    const second = uniqueTitle('Goal B');

    await page.goto('/week');

    const textarea = page.getByRole('textbox', { name: 'Goal for this week' });
    await textarea.fill(first);
    await page.getByRole('button', { name: /Save goal|Update goal/ }).click();
    await expect(page.getByText('Weekly goal saved.')).toBeVisible();

    await page.reload();
    await expect(textarea).toHaveValue(first);

    await textarea.fill(second);
    await page.getByRole('button', { name: 'Update goal' }).click();
    await expect(page.getByText('Weekly goal saved.')).toBeVisible();

    await page.reload();
    await expect(textarea).toHaveValue(second);
  });

  test('weekly goal empty submit shows validation error', async ({ page }) => {
    await page.goto('/week');

    const textarea = page.getByRole('textbox', { name: 'Goal for this week' });
    await textarea.fill('');
    await page.getByRole('button', { name: /Save goal|Update goal/ }).click();

    await expect(page.getByText('Weekly goal cannot be empty.')).toBeVisible();
  });

  test('week board task actions still work from cards', async ({ page }) => {
    const title = uniqueTitle('Week Manage');

    await page.goto('/week');
    await createTaskViaModal(page, { title });
    await page.goto('/week');

    const card = await openManageTask(page, title);
    await card.getByRole('button', { name: 'Mark in progress' }).click();
    await expect(taskCard(page, title).getByText('In Progress')).toBeVisible();
  });
});
