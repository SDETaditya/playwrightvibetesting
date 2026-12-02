import { test as base, type Page } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';

type TechShopFixtures = {
  authenticatedPage: Page;
};

function getRequiredCredentials(): { email: string; password: string } {
  const email = process.env.TEST_EMAIL;
  const password = process.env.TEST_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'TEST_EMAIL and TEST_PASSWORD environment variables must be set before running tests.'
    );
  }

  return { email, password };
}

/**
 * Shared Playwright fixtures for authenticated feature specs (catalog, cart, checkout).
 * Overrides `page` so any test requesting `{ page }` starts already signed in.
 */
export const test = base.extend<TechShopFixtures>({
  page: async ({ page }, use) => {
    const { email, password } = getRequiredCredentials();
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login(email, password);
    await loginPage.catalogHeading.waitFor({ state: 'visible' });

    await use(page);
  },

  authenticatedPage: async ({ page }, use) => {
    await use(page);
  },
});

export { expect } from '@playwright/test';
