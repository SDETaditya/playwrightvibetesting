import { expect, test } from './fixtures';
import { CartPage } from './pages/CartPage';

test.describe('Cart', () => {
  test.describe('Positive', () => {
    test('CART-POS-01: Adding a product from catalog shows it in the cart with totals', async ({
      page,
    }) => {
      const cartPage = new CartPage(page);

      await cartPage.addProductByName('Wireless Headphones');
      await expect(cartPage.navCartLink).toContainText('1');

      await cartPage.openCart();

      await expect(cartPage.heading).toBeVisible();
      await expect(cartPage.cartItemsHeading).toContainText('Cart Items (1)');
      await expect(cartPage.itemTitle('Wireless Headphones')).toBeVisible();
      await expect(cartPage.orderSummaryHeading).toBeVisible();
      await expect(cartPage.orderSummary.getByText('$4.99')).toBeVisible();
    });

    // [Regression — Known Bug] Changing quantity does not recalculate line total, Subtotal, or Total.
    test('CART-POS-02: Changing item quantity updates Cart Items count and order total', async ({
      page,
    }) => {
      const cartPage = new CartPage(page);

      await cartPage.addProductByName('Wireless Headphones');
      await cartPage.openCart();

      await cartPage.setFirstItemQuantity('3');

      await expect(cartPage.cartItemsHeading).toContainText('Cart Items (3)');
      await expect(cartPage.orderSummary.getByText('$215.97')).toBeVisible();
      await expect(cartPage.orderSummary.getByText('$220.96')).toBeVisible();
    });

    // [Regression — Known Bug] Removing the item leaves Order Summary totals and Cart Items (1).
    test('CART-POS-03: Removing an item clears it from the cart and resets summary', async ({
      page,
    }) => {
      const cartPage = new CartPage(page);

      await cartPage.addProductByName('Wireless Headphones');
      await cartPage.openCart();
      await cartPage.removeFirstItem();

      await expect(cartPage.navCartLink).toContainText('0');
      await expect(cartPage.itemTitle('Wireless Headphones')).toBeHidden();
      await expect(cartPage.orderSummary.getByText('$88.19')).toBeHidden();
    });

    test('CART-POS-04: Cart state persists across Products and Cart view switches', async ({
      page,
    }) => {
      const cartPage = new CartPage(page);

      await cartPage.addProductByName('Wireless Headphones');
      await cartPage.openCart();
      await cartPage.continueShopping();
      await cartPage.openCart();

      await expect(cartPage.navCartLink).toContainText('1');
      await expect(cartPage.itemTitle('Wireless Headphones')).toBeVisible();
    });

    // [Regression — Known Bug] Discount divides by 1000 instead of 100 ($88.19 instead of $71.99).
    test('CART-REG-01: Cart applies true percentage discount to unit price and totals', async ({
      page,
    }) => {
      const cartPage = new CartPage(page);

      await cartPage.addProductByName('Wireless Headphones');
      await cartPage.openCart();

      await expect(cartPage.cartView.getByText('$71.99 each')).toBeVisible();
      await expect(cartPage.orderSummary.getByText('$76.98')).toBeVisible();
    });
  });

  test.describe('Negative', () => {
    // [Regression — Known Bug] Empty cart shows no empty message and keeps Proceed to Checkout active.
    test('CART-NEG-01: Empty cart displays "Your cart is empty" and disables checkout', async ({
      page,
    }) => {
      const cartPage = new CartPage(page);

      await cartPage.addProductByName('Wireless Headphones');
      await cartPage.openCart();
      await cartPage.removeFirstItem();

      await expect(cartPage.emptyCartMessage).toBeVisible();
      await expect(cartPage.proceedToCheckoutButton).toBeDisabled();
    });
  });

  test.describe('Edge', () => {
    // [Regression — Known Bug] Spinbutton has no min="1" and accepts 0 and -1.
    test('CART-EDGE-01: Cart quantity cannot go below minimum of 1', async ({ page }) => {
      const cartPage = new CartPage(page);

      await cartPage.addProductByName('Wireless Headphones');
      await cartPage.openCart();

      await expect(cartPage.quantityInputs.first()).toHaveAttribute('min', '1');

      await cartPage.setFirstItemQuantity('-1');
      await expect(cartPage.navCartLink).not.toContainText('-1');
    });

    test('CART-EDGE-02: Cart state resets on full page reload', async ({ page }) => {
      const cartPage = new CartPage(page);

      await cartPage.addProductByName('Wireless Headphones');
      await expect(cartPage.navCartLink).toContainText('1');

      await page.reload();

      await expect(cartPage.navCartLink).toContainText('0');
    });

    // [Regression — Known Bug] Multi-item cart totals use broken 10x-smaller discounts.
    test('CART-EDGE-03: Cart calculates combined subtotal and total across multiple products', async ({
      page,
    }) => {
      const cartPage = new CartPage(page);

      await cartPage.addProductByName('Wireless Headphones'); // Wireless Headphones: $89.99 @ 20% off -> $71.99
      await cartPage.addProductByName('Mechanical Keyboard'); // Mechanical Keyboard: $129.99 @ 10% off -> $116.99
      await cartPage.openCart();

      await expect(cartPage.itemTitle('Wireless Headphones')).toBeVisible();
      await expect(cartPage.itemTitle('Mechanical Keyboard')).toBeVisible();
      await expect(cartPage.orderSummary.getByText('$188.98')).toBeVisible();
      await expect(cartPage.orderSummary.getByText('$193.97')).toBeVisible();
    });
  });
});
