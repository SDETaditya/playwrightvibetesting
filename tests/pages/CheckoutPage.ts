import type { Locator, Page } from '@playwright/test';

/**
 * Light Page Object for the TechShop Checkout and Order Confirmation views.
 * Holds locators and user actions only; assertions belong in spec files.
 */
export class CheckoutPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly placeOrderButton: Locator;
  readonly errorAlert: Locator;
  readonly confirmationHeading: Locator;
  readonly confirmationView: Locator;
  readonly navCartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Checkout' });
    this.placeOrderButton = page.getByRole('button', { name: 'Place Order' });
    this.errorAlert = page.getByRole('alert');
    this.confirmationHeading = page.getByRole('heading', { name: 'Order Placed!' });
    this.confirmationView = page
      .locator('div')
      .filter({ has: this.confirmationHeading })
      .last();
    this.navCartLink = page.getByRole('navigation').getByText(/Cart/);
  }

  /**
   * Resolves a checkout input by its visible field label without relying on
   * fragile sample-data placeholders (`John`, `123`, `10001`).
   * Recommendation: add `<label for="co-*">` in the app so `getByLabel` works directly.
   */
  fieldByLabel(label: string): Locator {
    return this.page.getByLabel(new RegExp('^' + label));
  }

  async fillForm(fields: Record<string, string>): Promise<void> {
    for (const [label, value] of Object.entries(fields)) {
      await this.fieldByLabel(label).fill(value);
    }
  }

  async submit(): Promise<void> {
    await this.placeOrderButton.click();
  }
}
