/**
 * Login Test Suite
 * Tags: @smoke @regression @login
 * Covers: valid login, invalid login, empty fields, keyboard login, URL verification
 */
const { test, expect } = require('../fixtures/testFixtures');

test.describe('Login Module', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  // ─── Positive Tests ──────────────────────────────────────────────────────

  test('@smoke @login Valid login with correct credentials', async ({ loginPage, page }) => {
    test.info().annotations.push({ type: 'story', description: 'TC001 - Valid Login' });

    await loginPage.login('Admin', 'admin123');
    await expect(page).toHaveURL(/dashboard/);
  });

  test('@smoke @login Login page logo is visible', async ({ loginPage }) => {
    const isVisible = await loginPage.isLogoVisible();
    expect(isVisible).toBeTruthy();
  });

  test('@regression @login Login using keyboard Tab and Enter keys', async ({ loginPage, page }) => {
    await loginPage.loginWithKeyboard('Admin', 'admin123');
    await expect(page).toHaveURL(/dashboard/);
  });

  test('@regression @login Verify username placeholder text', async ({ loginPage }) => {
    const placeholder = await loginPage.getUsernamePlaceholder();
    expect(placeholder).toBe('Username');
  });

  test('@regression @login Verify password placeholder text', async ({ loginPage }) => {
    const placeholder = await loginPage.getPasswordPlaceholder();
    expect(placeholder).toBe('Password');
  });

  test('@regression @login Verify page title', async ({ page }) => {
    await expect(page).toHaveTitle(/OrangeHRM/);
  });

  // ─── Negative Tests ──────────────────────────────────────────────────────

  test('@regression @login Invalid username shows error', async ({ loginPage }) => {
    await loginPage.login('invalidUser', 'admin123');
    const isError = await loginPage.isErrorDisplayed();
    expect(isError).toBeTruthy();

    const errorMsg = await loginPage.getErrorMessage();
    expect(errorMsg).toContain('Invalid credentials');
  });

  test('@regression @login Invalid password shows error', async ({ loginPage }) => {
    await loginPage.login('Admin', 'wrongpassword');
    const errorMsg = await loginPage.getErrorMessage();
    expect(errorMsg).toContain('Invalid credentials');
  });

  test('@regression @login Empty credentials show required field validation', async ({ page }) => {
    // Click login without filling credentials
    await page.getByRole('button', { name: 'Login' }).click();
    // OrangeHRM shows "Required" field validations (not an alert box)
    const requiredMessages = page.locator('.oxd-text.oxd-text--span.oxd-input-field-error-message');
    const count = await requiredMessages.count();
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('@regression @login Empty username shows required', async ({ page }) => {
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page.locator('.oxd-input-group .oxd-text').first()).toBeVisible();
  });

  // ─── Navigation Tests ────────────────────────────────────────────────────

  test('@regression @login Forgot password link navigates correctly', async ({ loginPage, page }) => {
    await loginPage.clickForgotPassword();
    await expect(page).toHaveURL(/requestPasswordResetCode/);
  });

  test('@regression @login Logout and redirect to login page', async ({ loginPage, dashboardPage, page }) => {
    await loginPage.login('Admin', 'admin123');
    await page.waitForURL(/dashboard/);
    await dashboardPage.logout();
    await expect(page).toHaveURL(/login/);
  });
});
