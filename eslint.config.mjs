import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default [
  ...tseslint.configs.recommended,
  {
    ...playwright.configs['flat/recommended'],
    files: ['tests/**/*.ts'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      'playwright/no-wait-for-timeout': 'error',
      'playwright/no-focused-test': 'error',
      'playwright/no-page-pause': 'error',
      'playwright/missing-playwright-await': 'error',
      // Specs use Page Object assertion helpers like expectValidationRejection()
      'playwright/expect-expect': 'off',
    },
  },
];
