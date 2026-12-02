import type { Locator, Page } from '@playwright/test';

/**
 * Light Page Object for the TechShop Catalog-to-Cart and Shopping Cart views.
 * Holds locators and user actions only; assertions belong in spec files.
 */
export class CartPage {
  readonly page: Page;
  readonly navCartLink: Locator;
  readonly navProductsLink: Locator;
  readonly addToCartButtons: Locator;
  readonly heading: Locator;
  readonly cartItemsHeading: Locator;
  readonly quantityInputs: Locator;
  readonly removeButtons: Locator;
  readonly orderSummaryHeading: Locator;
  readonly orderSummary: Locator;
  readonly cartView: Locator;
  readonly proceedToCheckoutButton: Locator;
  readonly continueShoppingButton: Locator;
  readonly emptyCartMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    // Recommendation: use <a href> or <button> for nav items so getByRole('link'|'button') works.
    this.navCartLink = page.getByRole('navigation').getByText(/Cart/);
    this.navProductsLink = page.getByRole('navigation').getByText('Products');
    this.addToCartButtons = page.getByRole('button', { name: 'Add to Cart' });
    this.heading = page.getByRole('heading', { name: 'Shopping Cart' });
    this.cartItemsHeading = page.getByRole('heading', { name: /Cart Items/ });
    this.quantityInputs = page.getByRole('spinbutton');
    this.removeButtons = page.getByRole('button', { name: 'Remove' });
    this.orderSummaryHeading = page.getByRole('heading', { name: 'Order Summary' });
    this.proceedToCheckoutButton = page.getByRole('button', { name: 'Proceed to Checkout' });
    // Recommendation: wrap Cart and Order Summary in <section aria-label="..."> so getByRole('region') can be used.
    this.orderSummary = page
      .locator('div')
      .filter({ has: this.orderSummaryHeading })
      .filter({ has: this.proceedToCheckoutButton })
      .last();
    this.cartView = page
      .locator('div')
      .filter({ has: this.heading })
      .filter({ has: this.cartItemsHeading })
      .last();
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
    this.emptyCartMessage = page.getByText('Your cart is empty');
  }

  async addProductByName(productName: string): Promise<void> {
    const productCard = this.page
      .locator('div')
      .filter({ has: this.page.getByText(productName, { exact: true }) })
      .filter({ has: this.addToCartButtons })
      .last();
    await productCard.getByRole('button', { name: 'Add to Cart' }).click();
  }

  async openCart(): Promise<void> {
    await this.navCartLink.click();
  }

  async setFirstItemQuantity(quantity: string): Promise<void> {
    const input = this.quantityInputs.first();
    await input.fill(quantity);
    await input.press('Enter');
  }

  async removeFirstItem(): Promise<void> {
    await this.removeButtons.first().click();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }

  itemTitle(name: string): Locator {
    return this.cartView.getByText(name, { exact: true });
  }
}
