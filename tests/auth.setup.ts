import fs from 'node:fs';
import path from 'node:path';
import { test as setup } from '@playwright/test';
import { LoginPage } from './pages/LoginPage';

const authDir = path.resolve(__dirname, '../playwright/.auth');
const storageStatePath = path.join(authDir, 'user.json');
const sessionStoragePath = path.join(authDir, 'session.json');

setup('authenticate once and save storageState', async ({ page }) => {
  const email = process.env.TEST_EMAIL;
  const password = process.env.TEST_PASSWORD;

  if (!email || !password) {
    throw new Error(
      'TEST_EMAIL and TEST_PASSWORD environment variables must be set before running setup.'
    );
  }

  fs.mkdirSync(authDir, { recursive: true });

  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(email, password);
  await loginPage.catalogHeading.waitFor({ state: 'visible' });

  await page.context().storageState({ path: storageStatePath });

  // TechShop stores session auth in sessionStorage, which storageState omits.
  const sessionEntries = await page.evaluate(() => JSON.stringify(sessionStorage));
  fs.writeFileSync(sessionStoragePath, sessionEntries, 'utf-8');
});
