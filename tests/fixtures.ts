import fs from 'node:fs';
import path from 'node:path';
import { test as base, type Page } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';

const authDir = path.resolve(__dirname, '../playwright/.auth');
const storageStatePath = path.join(authDir, 'user.json');
const sessionStoragePath = path.join(authDir, 'session.json');

type TechShopFixtures = {
  authenticatedPage: Page;
};

/**
 * Shared Playwright fixtures for authenticated feature specs (catalog, cart, checkout).
 * Reuses the auth state captured by `auth.setup.ts` instead of logging in through the UI
 * before every test.
 */
export const test = base.extend<TechShopFixtures>({
  storageState: async ({}, use) => {
    await use(fs.existsSync(storageStatePath) ? storageStatePath : undefined);
  },

  page: async ({ page }, use) => {
    if (fs.existsSync(sessionStoragePath)) {
      const sessionData = JSON.parse(fs.readFileSync(sessionStoragePath, 'utf-8')) as Record<
        string,
        string
      >;
      await page.addInitScript((entries: Record<string, string>) => {
        for (const [key, value] of Object.entries(entries)) {
          sessionStorage.setItem(key, value);
        }
      }, sessionData);
    }

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.catalogHeading.waitFor({ state: 'visible' });

    await use(page);
  },

  authenticatedPage: async ({ page }, use) => {
    await use(page);
  },
});

export { expect } from '@playwright/test';
