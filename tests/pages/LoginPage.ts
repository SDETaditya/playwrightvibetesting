import type { Locator, Page } from '@playwright/test';

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';

/**
 * Light Page Object for the TechShop Login view.
 * Holds locators and user actions only; assertions belong in spec files.
 */
export class LoginPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly browseAsGuestButton: Locator;
  readonly errorAlert: Locator;
  readonly catalogHeading: Locator;
  readonly navProductsLink: Locator;
  readonly navCartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Welcome back' });
    // Labels in broken-app lack `for`/`id` association; using accessible role/placeholder.
    // Recommendation: add `<label for="login-user">Email</label>` and `<label for="login-pass">Password</label>`
    // so tests can use `getByLabel('Email')` and `getByLabel('Password')`.
    this.emailInput = page.getByRole('textbox', { name: 'Username' });
    this.passwordInput = page.getByPlaceholder('Enter password');
    this.signInButton = page.getByRole('button', { name: 'Sign In' });
    this.browseAsGuestButton = page.getByRole('button', { name: 'Browse as Guest' });
    this.errorAlert = page.getByRole('alert');
    this.catalogHeading = page.getByRole('heading', { name: 'Our Products' });
    // Recommendation: use <a href> or <button> for nav items so getByRole('link'|'button') works.
    this.navProductsLink = page.getByRole('navigation').getByText('Products');
    this.navCartLink = page.getByRole('navigation').getByText('Cart');
  }

  async goto(): Promise<void> {
    await this.page.goto(BASE_URL);
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }

  async submitEmpty(): Promise<void> {
    await this.signInButton.click();
  }

  async browseAsGuest(): Promise<void> {
    await this.browseAsGuestButton.click();
  }
}
