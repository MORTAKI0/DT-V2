import { test, expect } from '../fixtures';

test.describe('public auth flows', () => {
  test('login page is accessible', async ({ page }) => {
    await page.goto('/auth/login');
    await expect(page.getByRole('heading', { name: 'Sign in to continue' })).toBeVisible();
  });

  test('signup page is accessible', async ({ page }) => {
    await page.goto('/auth/signup');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('/login redirects to /auth/login', async ({ page }) => {
    await page.goto('/login');
    await expect(page).toHaveURL(/\/auth\/login(?:\?.*)?$/);
  });

  test('login validation shows errors for empty/invalid fields', async ({ page }) => {
    await page.goto('/auth/login');

    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Enter your email and password to continue.')).toBeVisible();

    await page.getByLabel('Email').fill('invalid-email');
    await page.getByLabel('Password').fill('x');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  });

  test('signup validation shows mismatch and min length errors', async ({ page }) => {
    await page.goto('/auth/signup');

    await page.getByLabel('Email').fill('person@example.com');
    await page.getByLabel('Password', { exact: true }).fill('short');
    await page.getByLabel('Confirm password').fill('different');
    await page.getByRole('button', { name: 'Create account' }).click();

    await expect(page.getByText('Password must be at least 8 characters long.')).toBeVisible();
    await expect(page.getByText('Passwords do not match.')).toBeVisible();
  });

  test('invalid credentials show friendly auth error', async ({ page }) => {
    await page.goto('/auth/login');

    await page.getByLabel('Email').fill(`invalid-${Date.now()}@example.com`);
    await page.getByLabel('Password').fill('definitely-wrong-password');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByText('Invalid email or password.')).toBeVisible();
  });
});
