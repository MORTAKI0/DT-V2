---
name: nextjs-playwright-qa
description: >
  Generate, run, debug, and maintain Playwright end-to-end tests for Next.js
  App Router projects. Use this skill whenever the user wants to write tests,
  automate QA, check the app doesn't freeze or crash, verify components load,
  replace manual browser testing, test forms or auth flows, debug failing tests,
  or set up CI test pipelines. Triggers on: "write tests", "add e2e tests",
  "test this page", "automate QA", "app freezing", "component not loading",
  "test the flow", "playwright", "test suite", "CI tests", "replace manual
  testing", or any request to verify the app works correctly in a browser.
  Also trigger when the user shows a page, panel, form, or flow and asks
  how to verify it works.
---

# Next.js Playwright QA Skill

**Purpose**: Replace manual clicking. One command runs all checks automatically.

Stack: **Next.js 15 App Router · TypeScript · Playwright · Supabase Auth · pnpm**

---

## What This Skill Covers

| Phase | What it does |
|---|---|
| A — Planning | Turn a feature into test scenarios |
| B — Setup | Project config, browsers, CI defaults |
| C — Auth & State | Login once, reuse across all tests |
| D — Authoring | Write clean, resilient specs |
| E — Fixtures | Reusable setup and helpers |
| F — Execution | Run locally, in UI mode, or CI |
| G — Debugging | Traces, videos, screenshots, reruns |
| H — Isolation | Independent tests, no shared state leakage |
| I — Interactions | Drag-drop, dialogs, uploads, persistence |
| J — Maintenance | Selector updates, flaky test remediation |

---

## Phase A — Test Planning

Before writing a single line, turn the feature into scenarios.

### Scenario Template

For every feature or page, generate these 5 paths:

```
Feature: [page or feature name]

Happy path:
  → User does the normal flow end to end. What should they see?

Validation / error path:
  → User submits empty form, wrong input, or invalid action. What happens?

Persistence / refresh path:
  → User saves something, refreshes the page. Does it still appear?

Permission / auth path:
  → Unauthenticated user tries to access. Are they redirected?

Regression path:
  → What broke before? Write a test that would have caught it.
```

### Test Priority Rubric

| Priority | What to test first |
|---|---|
| Critical | Auth, core user flows, data submission |
| High | Navigation, panels loading, error states |
| Medium | Edge cases, empty states, loading states |
| Low | Visual-only details (test manually or with snapshots) |

### Smoke vs Full Suite

- **Smoke tests** (`--grep @smoke`): 5-10 tests covering login + one critical flow. Run on every PR.
- **Full suite**: All tests. Run nightly or before release.
- **Flaky/high-risk** (`--grep @flaky`): Isolated suite for known complex interactions.

---

## Phase B — Environment & Setup

### Install

```bash
pnpm add -D @playwright/test
pnpm exec playwright install chromium firefox webkit
```

### `playwright.config.ts` — Full Template

```ts
import { defineConfig, devices } from '@playwright/test'
import dotenv from 'dotenv'

if (!process.env.CI) dotenv.config({ path: '.env.test' })

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? 'github' : 'html',

  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    { name: 'setup', testMatch: '**/auth.setup.ts' },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      dependencies: ['setup'],
    },
    {
      name: 'public',
      testMatch: '**/public/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
```

### `package.json` scripts

```json
{
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:headed": "playwright test --headed",
    "test:e2e:debug": "playwright test --debug",
    "test:e2e:report": "playwright show-report",
    "test:e2e:codegen": "playwright codegen http://localhost:3000",
    "test:smoke": "playwright test --grep @smoke"
  }
}
```

### `.env.test`

```
BASE_URL=http://localhost:3000
E2E_EMAIL=testuser@example.com
E2E_PASSWORD=test-password-123
```

> Add `.env.test` and `playwright/.auth` to `.gitignore`.

---

## Phase C — Auth & State Management

### Setup: Gitignore Auth Files First

```bash
mkdir -p playwright/.auth
echo "playwright/.auth" >> .gitignore
```

> Auth state files contain real session cookies. Never commit them.

### `tests/e2e/auth.setup.ts` — Login Once Per Run

```ts
import { test as setup, expect } from '@playwright/test'
import path from 'path'

const authFile = path.join(__dirname, '../../playwright/.auth/user.json')

setup('authenticate', async ({ page }) => {
  await page.goto('/login')

  await page.getByLabel('Email').fill(process.env.E2E_EMAIL!)
  await page.getByLabel('Password').fill(process.env.E2E_PASSWORD!)
  await page.getByRole('button', { name: /sign in/i }).click()

  await expect(page).toHaveURL(/dashboard|today|home/)

  // Saves cookies + localStorage + IndexedDB to file
  await page.context().storageState({ path: authFile })
})
```

### Resetting Auth for Public Page Tests

```ts
import { test } from '@playwright/test'

// This file's tests run without auth
test.use({ storageState: { cookies: [], origins: [] } })

test('login page is accessible without auth', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByLabel('Email')).toBeVisible()
})
```

### Worker-Scoped Auth (Parallel-Safe)

```ts
// playwright/fixtures.ts
import { test as baseTest, expect } from '@playwright/test'
import fs from 'fs'
import path from 'path'

export * from '@playwright/test'

export const test = baseTest.extend<{}, { workerStorageState: string }>({
  storageState: ({ workerStorageState }, use) => use(workerStorageState),

  workerStorageState: [async ({ browser }, use) => {
    const id = test.info().parallelIndex
    const fileName = path.resolve(
      test.info().project.outputDir,
      `.auth/worker-${id}.json`
    )

    if (fs.existsSync(fileName)) {
      await use(fileName)
      return
    }

    const page = await browser.newPage({ storageState: undefined })
    await page.goto('/login')
    await page.getByLabel('Email').fill(process.env.E2E_EMAIL!)
    await page.getByLabel('Password').fill(process.env.E2E_PASSWORD!)
    await page.getByRole('button', { name: /sign in/i }).click()
    await expect(page).toHaveURL(/dashboard/)
    await page.context().storageState({ path: fileName })
    await page.close()
    await use(fileName)
  }, { scope: 'worker' }],
})
```

---

## Phase D — Test Authoring

### Locator Priority (Most to Least Resilient)

```
1. getByRole()        mirrors how users see the page, most resilient
2. getByLabel()       for form inputs
3. getByPlaceholder() for inputs without labels
4. getByText()        for visible text content
5. getByTestId()      explicit contract for custom/dynamic components
6. getByAltText()     for images
7. CSS / XPath        NEVER USE — breaks with every UI change
```

```ts
// Good — role-based
await page.getByRole('button', { name: /save/i }).click()
await page.getByLabel('Task title').fill('My task')

// Good — testId for custom panels
await page.getByTestId('task-panel').getByRole('listitem').first()

// Bad — CSS breaks on refactor
await page.locator('button.btn-primary.save-btn').click()
await page.locator('.task-panel > div > ul > li:first-child')
```

### Assertion Style Guide

```ts
await expect(page.getByText('Task saved')).toBeVisible()
await expect(page).toHaveURL(/\/dashboard/)
await expect(page.getByLabel('Title')).toHaveValue('My task')
await expect(page.getByRole('listitem')).toHaveCount(3)
await expect(page.getByTestId('spinner')).not.toBeVisible()
await expect(page.getByRole('button')).toBeEnabled()
```

### Test Naming Convention

```
[noun] [verb] [expected outcome]

task panel renders without freezing
create task form submits and shows new task
unauthenticated user is redirected to login
weekly goal persists after page refresh
```

### Pattern 1 — Page loads without crash

```ts
import { test, expect } from '../fixtures'

test('dashboard loads without JS errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))

  await page.goto('/')
  await expect(page.getByRole('main')).toBeVisible()

  expect(errors).toHaveLength(0)
})
```

### Pattern 2 — Component renders correctly

```ts
test('task panel shows task list @smoke', async ({ page }) => {
  await page.goto('/dashboard')

  const panel = page.getByTestId('task-panel')
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('listitem').first()).toBeVisible()
})
```

### Pattern 3 — No freeze or infinite loading

```ts
test('dashboard does not hang on load', async ({ page }) => {
  await page.goto('/dashboard', { waitUntil: 'networkidle' })

  await expect(page.getByText('Loading...')).not.toBeVisible()
  await expect(page.getByTestId('skeleton')).not.toBeVisible()
})
```

### Pattern 4 — Navigation

```ts
test('sidebar navigation routes correctly', async ({ page }) => {
  await page.goto('/')

  await page.getByRole('link', { name: 'Projects' }).click()
  await expect(page).toHaveURL(/\/projects/)
  await expect(page.getByRole('heading', { name: 'Projects' })).toBeVisible()
})
```

### Pattern 5 — Form submission

```ts
test('create task form submits successfully', async ({ page }) => {
  await page.goto('/tasks')

  await page.getByRole('button', { name: /new task/i }).click()
  await expect(page.getByRole('dialog')).toBeVisible()

  await page.getByLabel('Task title').fill('Test task from Playwright')
  await page.getByRole('button', { name: /save/i }).click()

  await expect(page.getByRole('dialog')).not.toBeVisible()
  await expect(page.getByText('Test task from Playwright')).toBeVisible()
})
```

### Pattern 6 — Persistence after refresh

```ts
test('weekly goal persists after page refresh', async ({ page }) => {
  await page.goto('/week')

  await page.getByRole('textbox', { name: /weekly goal/i }).fill('Ship v1.2')
  await page.getByRole('button', { name: /save/i }).click()
  await expect(page.getByText('Ship v1.2')).toBeVisible()

  await page.reload()
  await expect(page.getByText('Ship v1.2')).toBeVisible()
})
```

### Pattern 7 — Auth redirect

```ts
test('unauthenticated user is redirected to login @smoke', async ({ page }) => {
  await page.context().clearCookies()
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/login/)
})
```

### Pattern 8 — Network error handling

```ts
test('shows error state when API fails', async ({ page }) => {
  await page.route('**/api/tasks', (route) =>
    route.fulfill({ status: 500, body: 'Server Error' })
  )

  await page.goto('/tasks')
  await expect(page.getByText(/something went wrong/i)).toBeVisible()
})
```

---

## Phase E — Fixtures & Reusable Setup

### `tests/e2e/fixtures.ts` — Shared Base with Error Listener

```ts
import { test as base, expect } from '@playwright/test'

export const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = []

    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })

    await use(page)

    if (errors.length > 0) {
      throw new Error(`Browser errors detected:\n${errors.join('\n')}`)
    }
  },
})

export { expect }
```

> Always import `test` from `fixtures.ts`, not from `@playwright/test` directly.

### Custom Fixture — Authenticated Page

```ts
export const authedTest = base.extend({
  signedInPage: async ({ page }, use) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill(process.env.E2E_EMAIL!)
    await page.getByLabel('Password').fill(process.env.E2E_PASSWORD!)
    await page.getByRole('button', { name: /sign in/i }).click()
    await expect(page).toHaveURL(/dashboard/)
    await use(page)
  },
})
```

---

## Phase F — Execution Commands

```bash
# All tests headlessly (CI mode)
pnpm test:e2e

# Visual UI — watch tests execute live (best for development)
pnpm test:e2e:ui

# Single file
pnpm exec playwright test tests/e2e/dashboard.spec.ts

# Tests matching a name
pnpm exec playwright test -g "task panel"

# Smoke tests only
pnpm test:smoke

# Single browser
pnpm exec playwright test --project=chromium

# See the browser open
pnpm test:e2e:headed

# Step-through debugger
pnpm test:e2e:debug

# Generate tests by clicking around your app
pnpm test:e2e:codegen

# Open HTML report after run
pnpm test:e2e:report

# Detect flaky tests
pnpm exec playwright test --repeat-each 10
```

---

## Phase G — Debugging & Failure Analysis

When a test fails you get automatically (from Phase B config):
- **Screenshot** — exact browser state at failure
- **Video** — full replay of the test run
- **Trace** — step-by-step DOM snapshots + network + console

### Trace Workflow

```bash
# Force trace on a specific run
pnpm exec playwright test tests/e2e/dashboard.spec.ts --trace on

# Open trace viewer
pnpm exec playwright show-trace test-results/<test-name>/trace.zip
```

Trace viewer shows: timeline, DOM before/after each action, network requests, console output. Use it for CI failures where you cannot watch the test live.

### Failure Triage Checklist

```
1. Read the error message — Playwright errors are descriptive
2. Open the screenshot — what did the browser actually show?
3. Open the trace — which step failed and what was the DOM?
4. Is the locator still valid? (UI may have changed)
5. Is there a timing issue? (replace waitForTimeout with expect())
6. Is there a network failure? (check Network tab in trace)
7. Is the test polluting state from a previous test?
8. Run with --debug to step through interactively
```

### Diagnosing Flaky Tests

```bash
pnpm exec playwright test -g "test name" --repeat-each 10
```

Common causes and fixes:

```ts
// Cause: artificial timeout
await page.waitForTimeout(2000)  // flaky — remove this

// Fix: web-first assertion — waits automatically
await expect(page.getByRole('button', { name: /save/i })).toBeVisible()
await page.getByRole('button', { name: /save/i }).click()
```

Other causes: test depends on previous test data, race between API and assertion, hardcoded non-unique test data.

---

## Phase H — Isolation & Reliability

### Rules

1. Every test is independent. Tests must pass in any order.
2. No shared mutable state between tests.
3. Fresh browser context per test by default (Playwright handles this).
4. Seed data inside the test or `beforeEach`, not in a shared file.
5. No `test.only()` left in commits — `forbidOnly: true` in CI config catches this.

### Anti-Pattern vs Correct

```ts
// Bad — depends on test order
test('view task', async ({ page }) => {
  await page.goto('/tasks')
  await expect(page.getByText('Task from previous test')).toBeVisible()
})

// Good — self-contained
test('view task', async ({ page }) => {
  await page.request.post('/api/tasks', { data: { title: 'My task' } })
  await page.goto('/tasks')
  await expect(page.getByText('My task')).toBeVisible()
})
```

### Multi-User Context

```ts
test('admin sees all users, viewer sees only their own', async ({ browser }) => {
  const adminCtx = await browser.newContext({ storageState: 'playwright/.auth/admin.json' })
  const viewerCtx = await browser.newContext({ storageState: 'playwright/.auth/viewer.json' })

  const adminPage = await adminCtx.newPage()
  const viewerPage = await viewerCtx.newPage()

  await adminPage.goto('/users')
  await expect(adminPage.getByRole('listitem')).toHaveCount(10)

  await viewerPage.goto('/users')
  await expect(viewerPage.getByRole('listitem')).toHaveCount(1)

  await adminCtx.close()
  await viewerCtx.close()
})
```

---

## Phase I — Interaction-Heavy Testing

### Drag and Drop

```ts
test('task can be dragged to done column', async ({ page }) => {
  await page.goto('/board')

  const task = page.getByTestId('task-card-1')
  const doneColumn = page.getByTestId('column-done')

  await task.dragTo(doneColumn)
  await expect(doneColumn.getByText('My Task')).toBeVisible()
})
```

### File Upload

```ts
test('user can upload an avatar', async ({ page }) => {
  await page.goto('/settings')

  await page.getByLabel('Upload avatar').setInputFiles('tests/fixtures/avatar.png')
  await page.getByRole('button', { name: /save/i }).click()
  await expect(page.getByAltText('User avatar')).toBeVisible()
})
```

### Dialog / Modal

```ts
test('delete confirmation dialog works', async ({ page }) => {
  await page.goto('/tasks')

  await page.getByRole('button', { name: /delete/i }).first().click()

  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText(/are you sure/i)).toBeVisible()

  await dialog.getByRole('button', { name: /confirm/i }).click()
  await expect(dialog).not.toBeVisible()
})
```

### Multi-Tab

```ts
test('link opens correct URL in new tab', async ({ page, context }) => {
  await page.goto('/dashboard')

  const [newTab] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('link', { name: /open in new tab/i }).click(),
  ])

  await newTab.waitForLoadState()
  await expect(newTab).toHaveURL(/\/details/)
})
```

### Optimistic UI + Persistence

```ts
test('optimistic update shows immediately and persists on refresh', async ({ page }) => {
  await page.goto('/goals')

  await page.getByRole('textbox', { name: /goal/i }).fill('Launch feature')
  await page.getByRole('button', { name: /save/i }).click()

  // Appears immediately (optimistic)
  await expect(page.getByText('Launch feature')).toBeVisible()

  // Still there after reload (server confirmed)
  await page.reload()
  await expect(page.getByText('Launch feature')).toBeVisible()
})
```

---

## Phase J — Maintenance & Hardening

### When UI Changes Break Tests

```bash
# 1. See what broke
pnpm exec playwright test --reporter=list

# 2. Get new locators with codegen
pnpm exec playwright codegen http://localhost:3000/changed-page

# 3. Replace old locators in specs (prefer getByRole or getByTestId)
# 4. Add data-testid to element if needed for stability
```

### Adding `data-testid` to Components

Use for panels, cards, and custom interactive elements where `getByRole` is not specific enough.

```tsx
<div data-testid="task-panel">
  <ul>
    {tasks.map(task => (
      <li data-testid={`task-item-${task.id}`} key={task.id}>
        {task.title}
      </li>
    ))}
  </ul>
</div>
```

Only add where needed. Prefer `getByRole`, `getByLabel`, `getByText` first.

### Flaky Test Remediation Checklist

```
□ Replace all waitForTimeout() with web-first assertions
□ Ensure test does not rely on previous test's data
□ Use unique data per run (e.g., title + Date.now())
□ Check for race between network response and assertion
□ Add data-testid to unstable elements
□ Run --repeat-each 10 to confirm fix
```

### Pre-Merge Review Checklist

```
□ No test.only() remaining
□ No waitForTimeout() calls
□ No CSS selectors or XPath
□ Each test is independent
□ Critical path tests tagged @smoke
□ Tests pass in chromium, firefox, webkit
```

---

## File Structure

```
tests/
└── e2e/
    ├── fixtures.ts              shared test base with error listener
    ├── auth.setup.ts            login once, save session
    ├── public/
    │   └── login.spec.ts        no auth required
    └── app/
        ├── dashboard.spec.ts
        ├── tasks.spec.ts
        ├── projects.spec.ts
        ├── navigation.spec.ts
        └── social-pipeline.spec.ts

playwright/
└── .auth/
    └── user.json               gitignored — never commit

playwright.config.ts
.env.test                       gitignored
```

---

## Quick Reference

### Locators

```ts
page.getByRole('button', { name: /save/i })
page.getByLabel('Email')
page.getByPlaceholder('Search...')
page.getByText('Welcome back')
page.getByTestId('task-panel')
page.getByAltText('Avatar')
```

### Assertions

```ts
await expect(locator).toBeVisible()
await expect(locator).not.toBeVisible()
await expect(page).toHaveURL(/\/dashboard/)
await expect(locator).toHaveValue('text')
await expect(locator).toHaveCount(5)
await expect(locator).toContainText('partial text')
await expect(locator).toBeEnabled()
await expect(locator).toBeDisabled()
```

### Never Use

```ts
page.waitForTimeout(2000)          // causes flaky tests
page.locator('button.save-btn')    // breaks on CSS refactor
page.locator('//div/button[1]')    // XPath, too brittle
```

---

## When to Write a New Test

- You add a new page or route → add a smoke test
- You add a panel or major component → test it renders
- You add a form → test happy path and error path
- You fix a bug → write the test that would have caught it
- You keep manually testing the same flow → automate it
