import { test, expect } from '../fixtures';
import { openAddTaskModal, uniqueTitle } from '../helpers/app';

test.describe('navigation shell', () => {
  test.use({ viewport: { width: 1365, height: 900 } });

  test('sidebar navigation routes correctly @smoke', async ({ page }) => {
    await page.goto('/dashboard');

    await page.getByRole('link', { name: 'Today' }).click();
    await expect(page).toHaveURL(/\/today$/);
    await expect(page.getByRole('heading', { name: 'Today' }).first()).toBeVisible();

    await page.getByRole('link', { name: 'Week' }).click();
    await expect(page).toHaveURL(/\/week$/);
    await expect(page.getByRole('heading', { name: 'Week' }).first()).toBeVisible();

    await page.getByRole('link', { name: 'Projects' }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole('heading', { name: 'Projects' }).first()).toBeVisible();

    await page.getByRole('link', { name: 'Dashboard' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('keyboard shortcut opens modal unless typing in an input', async ({ page }) => {
    await page.goto('/today');

    await page.keyboard.press('n');
    await expect(page.getByTestId('add-task-modal')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('add-task-modal')).toBeHidden();

    const inlineTitleInput = page.getByPlaceholder('Close navigation polish');
    await inlineTitleInput.click();
    await inlineTitleInput.fill('drafting');
    await page.keyboard.press('n');

    await expect(page.getByTestId('add-task-modal')).toBeHidden();
  });

  test('add task modal can close by button, overlay and escape', async ({ page }) => {
    await page.goto('/dashboard');

    await openAddTaskModal(page);
    await page.getByRole('button', { name: 'Close add task modal' }).click();
    await expect(page.getByTestId('add-task-modal')).toBeHidden();

    await openAddTaskModal(page);
    await page.getByTestId('add-task-modal').click({ position: { x: 4, y: 4 } });
    await expect(page.getByTestId('add-task-modal')).toBeHidden();

    await openAddTaskModal(page);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('add-task-modal')).toBeHidden();
  });

  test('sign out sends user back to login @smoke', async ({ page }) => {
    await page.goto('/dashboard');
    const signOutButton = page.getByRole('button', { name: 'Sign out' });
    await signOutButton.scrollIntoViewIfNeeded();
    await signOutButton.click();
    await expect(page).toHaveURL(/\/auth\/login$/);
  });

  test('can sign in again after sign out', async ({ page }) => {
    const email = process.env.E2E_EMAIL;
    const password = process.env.E2E_PASSWORD;
    test.skip(!email || !password, 'E2E credentials are required.');

    await page.goto('/dashboard');
    const signOutButton = page.getByRole('button', { name: 'Sign out' });
    await signOutButton.scrollIntoViewIfNeeded();
    await signOutButton.click();
    await expect(page).toHaveURL(/\/auth\/login$/);

    await page.getByLabel('Email').fill(email!);
    await page.getByLabel('Password').fill(password!);
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByText('Welcome back to DoItTimer')).toBeVisible();
  });

  test('quick capture creates a task from shell modal', async ({ page }) => {
    const title = uniqueTitle('Shell Task');
    await page.goto('/dashboard');

    await openAddTaskModal(page);
    const modal = page.getByTestId('add-task-modal');
    await modal.getByLabel('Task title').fill(title);
    await modal.getByRole('button', { name: 'Create task' }).click();
    await expect(modal).toBeHidden();

    await page.goto('/projects');
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
  });
});
