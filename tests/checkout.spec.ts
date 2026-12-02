import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';

const VALID_CHECKOUT_DATA: Record<string, string> = {
  'First Name': 'Jane',
  'Last Name': 'Doe',
  Address: '123 Main St',
  City: 'New York',
  'ZIP Code': '10001',
  'Email Address': 'jane@example.com',
  'Phone Number': '5551234567',
  'Card Number': '1234567890123456',
  Expiry: '12/28',
  CVV: '123',
};

/**
 * Helper to walk the real UI path from Catalog -> Cart -> Proceed to Checkout.
 *
 * BLOCKER DEPENDENCY (CHK-POS-01):
 * In the broken app, clicking "Proceed to Checkout" (`proceedToCheckoutBuggy()`)
 * does not respond, so reaching the Checkout view through the UI fails here.
 * All downstream checkout tests below will stay RED until this blocker is fixed,
 * and will pass once the blocker and validation/confirmation bugs are resolved.
 */
async function goToCheckoutViaCart(page: Page): Promise<{
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
}> {
  const cartPage = new CartPage(page);
  const checkoutPage = new CheckoutPage(page);

  await cartPage.addProductByName('Wireless Headphones');
  await cartPage.openCart();
  await cartPage.proceedToCheckoutButton.click();
  await expect(checkoutPage.heading).toBeVisible();

  return { cartPage, checkoutPage };
}

async function expectValidationRejection(
  checkoutPage: CheckoutPage,
  overrides: Record<string, string>
): Promise<void> {
  await checkoutPage.fillForm({ ...VALID_CHECKOUT_DATA, ...overrides });
  await checkoutPage.submit();

  await expect(checkoutPage.errorAlert).toBeVisible();
  await expect(checkoutPage.confirmationHeading).toBeHidden();
}

test.describe('Checkout', () => {
  test.describe('Positive', () => {
    // [Regression — Known Bug — BLOCKER] Proceed to Checkout does not respond to clicks.
    test('CHK-POS-01: Proceed to Checkout button navigates from Cart to Checkout view', async ({
      page,
    }) => {
      const { checkoutPage } = await goToCheckoutViaCart(page);

      await expect(checkoutPage.heading).toBeVisible();
      await expect(checkoutPage.placeOrderButton).toBeVisible();
    });

    // [Blocked by CHK-POS-01] Also covers missing order reference and uncleared cart.
    test('CHK-POS-02: Valid checkout shows confirmation with order reference and clears cart', async ({
      page,
    }) => {
      const { checkoutPage } = await goToCheckoutViaCart(page);

      await checkoutPage.fillForm(VALID_CHECKOUT_DATA);
      await checkoutPage.submit();

      await expect(checkoutPage.confirmationHeading).toBeVisible();
      await expect(checkoutPage.confirmationView).toContainText(/ORD-\w+|#\d+/i);
      await expect(checkoutPage.navCartLink).toContainText('0');
    });
  });

  test.describe('Negative', () => {
    // [Blocked by CHK-POS-01] Also covers empty-form submission bug.
    test('CHK-NEG-01: Checkout rejects empty required fields', async ({ page }) => {
      const { checkoutPage } = await goToCheckoutViaCart(page);

      await checkoutPage.submit();

      await expect(checkoutPage.errorAlert).toBeVisible();
      await expect(checkoutPage.heading).toBeVisible();
      await expect(checkoutPage.confirmationHeading).toBeHidden();
    });

    // Data-driven validation matrix for negative field formats (all blocked by CHK-POS-01).
    const invalidFieldCases: Array<{ id: string; title: string; overrides: Record<string, string> }> = [
      { id: 'CHK-NEG-02', title: 'Checkout rejects invalid email format', overrides: { 'Email Address': 'not-an-email' } },
      { id: 'CHK-NEG-03', title: 'Checkout rejects phone numbers that are not 10 digits', overrides: { 'Phone Number': '123' } },
      { id: 'CHK-NEG-04', title: 'Checkout rejects card numbers that are not 16 digits', overrides: { 'Card Number': '123' } },
      { id: 'CHK-NEG-05', title: 'Checkout rejects CVV with letters', overrides: { CVV: 'abc' } },
      { id: 'CHK-NEG-05b', title: 'Checkout rejects CVV with symbols', overrides: { CVV: '!@#' } },
    ];

    for (const { id, title, overrides } of invalidFieldCases) {
      test(`${id}: ${title}`, async ({ page }) => {
        const { checkoutPage } = await goToCheckoutViaCart(page);
        await expectValidationRejection(checkoutPage, overrides);
      });
    }
  });

  test.describe('Edge', () => {
    // Data-driven boundary validation matrix (all blocked by CHK-POS-01).
    const boundaryCases: Array<{ id: string; title: string; overrides: Record<string, string> }> = [
      { id: 'CHK-EDGE-01a', title: 'Checkout rejects past card expiry date', overrides: { Expiry: '01/20' } },
      { id: 'CHK-EDGE-01b', title: 'Checkout rejects invalid card expiry month', overrides: { Expiry: '99/99' } },
      { id: 'CHK-EDGE-02a', title: 'Checkout rejects 15-digit card number', overrides: { 'Card Number': '123456789012345' } },
      { id: 'CHK-EDGE-02b', title: 'Checkout rejects 17-digit card number', overrides: { 'Card Number': '12345678901234567' } },
      { id: 'CHK-EDGE-04a', title: 'Checkout rejects 2-digit CVV', overrides: { CVV: '12' } },
      { id: 'CHK-EDGE-04b', title: 'Checkout rejects 4-digit CVV', overrides: { CVV: '1234' } },
    ];

    for (const { id, title, overrides } of boundaryCases) {
      test(`${id}: ${title}`, async ({ page }) => {
        const { checkoutPage } = await goToCheckoutViaCart(page);
        await expectValidationRejection(checkoutPage, overrides);
      });
    }

    test('CHK-EDGE-03: Checkout cannot be entered when cart is empty', async ({ page }) => {
      const cartPage = new CartPage(page);
      const checkoutPage = new CheckoutPage(page);

      await cartPage.openCart();

      await expect(cartPage.proceedToCheckoutButton).toBeHidden();
      await expect(checkoutPage.heading).toBeHidden();
    });
  });
});
