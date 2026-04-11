import { test as base, expect } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, use) => {
    const pageErrors: string[] = [];

    page.on('pageerror', (error) => {
      pageErrors.push(error.message);
    });

    await use(page);

    if (pageErrors.length > 0) {
      throw new Error(`Unhandled page errors:\n${pageErrors.join('\n')}`);
    }
  },
});

export { expect };
