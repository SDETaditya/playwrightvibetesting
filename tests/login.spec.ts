import { expect, test } from './fixtures/auth.fixture';

test.describe('Login', () => {
  test.describe('Positive', () => {
    test('LOGIN-POS-01: Login succeeds with valid credentials and shows product catalog', async ({
      loginPage,
      credentials,
    }) => {
      await loginPage.login(credentials.email, credentials.password);

      await expect(loginPage.catalogHeading).toBeVisible();
      await expect(loginPage.heading).toBeHidden();
    });

    test('LOGIN-POS-02: Browse as Guest navigates to product catalog', async ({ loginPage }) => {
      await loginPage.browseAsGuest();

      await expect(loginPage.catalogHeading).toBeVisible();
      await expect(loginPage.heading).toBeHidden();
    });
  });

  test.describe('Negative', () => {
    // [Regression — Known Bug] Empty submission currently logs in instead of showing an error.
    test('LOGIN-NEG-01: Login rejects empty email and password', async ({ loginPage }) => {
      await loginPage.submitEmpty();

      await expect(loginPage.errorAlert).toBeVisible();
      await expect(loginPage.heading).toBeVisible();
      await expect(loginPage.catalogHeading).toBeHidden();
    });

    // [Regression — Known Bug] Invalid email format currently logs in instead of showing an error.
    test('LOGIN-NEG-02: Login rejects invalid email format', async ({
      loginPage,
      credentials,
    }) => {
      await loginPage.login('notanemail', credentials.password);

      await expect(loginPage.errorAlert).toBeVisible();
      await expect(loginPage.heading).toBeVisible();
      await expect(loginPage.catalogHeading).toBeHidden();
    });

    // [Regression — Known Bug] Wrong password currently logs in instead of showing an error.
    test('LOGIN-NEG-03: Login rejects wrong password', async ({ loginPage, credentials }) => {
      await loginPage.login(credentials.email, 'wrong-password-123');

      await expect(loginPage.errorAlert).toBeVisible();
      await expect(loginPage.heading).toBeVisible();
      await expect(loginPage.catalogHeading).toBeHidden();
    });

    // [Regression — Known Bug] Missing password with valid email currently logs in.
    test('LOGIN-NEG-04: Login rejects missing password when email is provided', async ({
      loginPage,
      credentials,
    }) => {
      await loginPage.login(credentials.email, '');

      await expect(loginPage.errorAlert).toBeVisible();
      await expect(loginPage.heading).toBeVisible();
      await expect(loginPage.catalogHeading).toBeHidden();
    });
  });

  test.describe('Edge', () => {
    // [Regression — Known Bug] #login-pass currently uses type="text" instead of type="password".
    test('LOGIN-EDGE-01: Password field masks input characters', async ({ loginPage }) => {
      await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');
    });

    // [Regression — Known Bug] Reloading currently resets state back to the Login screen.
    test('LOGIN-EDGE-02: Authenticated session persists across page reload', async ({
      loginPage,
      credentials,
    }) => {
      await loginPage.login(credentials.email, credentials.password);
      await expect(loginPage.catalogHeading).toBeVisible();

      await loginPage.page.reload();

      await expect(loginPage.catalogHeading).toBeVisible();
      await expect(loginPage.heading).toBeHidden();
    });

    // [Regression — Known Bug] Navbar Products and Cart links are visible before authentication.
    test('LOGIN-EDGE-03: Navigation links are gated before login', async ({ loginPage }) => {
      await expect(loginPage.navProductsLink).toBeHidden();
      await expect(loginPage.navCartLink).toBeHidden();
    });
  });
});
