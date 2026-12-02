import { test as base, type Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

export interface Credentials {
  email: string;
  password: string;
}

type AuthFixtures = {
  loginPage: LoginPage;
  credentials: Credentials;
  authenticatedPage: Page;
};

function getCredentials(): Credentials {
  const email = process.env.TEST_EMAIL;
  const password = process.env.TEST_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'TEST_EMAIL and TEST_PASSWORD environment variables must be set before running tests.'
    );
  }

  return { email, password };
}

export const test = base.extend<AuthFixtures>({
  credentials: async ({}, use) => {
    await use(getCredentials());
  },

  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },

  authenticatedPage: async ({ page, credentials }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(credentials.email, credentials.password);
    await use(page);
  },
});

export { expect } from '@playwright/test';
