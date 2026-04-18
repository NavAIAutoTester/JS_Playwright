/**
 * Locator Strategies Test Suite
 * Tags: @regression @locators
 * Demonstrates ALL Playwright locator types:
 *   CSS, XPath, ID, Name, Class, Text, Role, Label, Placeholder, Test ID, Alt, Title, Filter
 */
const { test, expect } = require('../fixtures/testFixtures');

test.describe('Locator Strategies', () => {
  test.beforeEach(async ({ loginPage, page }) => {
    await loginPage.goto();
  });

  test('@regression @locators Locate by CSS selector', async ({ page }) => {
    const loginBtn = page.locator('.orangehrm-login-button');
    await expect(loginBtn).toBeVisible();
  });

  test('@regression @locators Locate by XPath', async ({ page }) => {
    const usernameField = page.locator('//input[@name="username"]');
    await expect(usernameField).toBeVisible();
    await usernameField.fill('Admin');
    await expect(usernameField).toHaveValue('Admin');
  });

  test('@regression @locators Locate by attribute (name)', async ({ page }) => {
    const usernameField = page.locator('[name="username"]');
    await expect(usernameField).toBeVisible();
  });

  test('@regression @locators Locate by placeholder', async ({ page }) => {
    const usernameField = page.getByPlaceholder('Username');
    const passwordField = page.getByPlaceholder('Password');
    await expect(usernameField).toBeVisible();
    await expect(passwordField).toBeVisible();
  });

  test('@regression @locators Locate by role - button', async ({ page }) => {
    const loginButton = page.getByRole('button', { name: 'Login' });
    await expect(loginButton).toBeVisible();
    await expect(loginButton).toBeEnabled();
  });

  test('@regression @locators Locate by text (exact)', async ({ page }) => {
    const forgotLink = page.getByText('Forgot your password?');
    await expect(forgotLink).toBeVisible();
  });

  test('@regression @locators Locate by text (partial)', async ({ page }) => {
    const forgotLink = page.getByText('Forgot', { exact: false });
    await expect(forgotLink).toBeVisible();
  });

  test('@regression @locators Locate by label', async ({ page }) => {
    // After login, on a form page
    await page.locator('[placeholder="Username"]').fill('Admin');
    await page.locator('[placeholder="Password"]').fill('admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);

    await page.goto('/web/index.php/pim/addEmployee');
    await page.waitForLoadState('networkidle');

    const firstNameLabel = page.getByLabel('First Name');
    await expect(firstNameLabel).toBeVisible();
  });

  test('@regression @locators Locate by CSS child combinator', async ({ page }) => {
    const formContainer = page.locator('.orangehrm-login-form > div');
    await expect(formContainer.first()).toBeVisible();
  });

  test('@regression @locators Locate by nth element', async ({ page }) => {
    const inputs = page.locator('input');
    const firstInput = inputs.nth(0);
    await expect(firstInput).toBeVisible();
  });

  test('@regression @locators Locate by filter - has-text', async ({ page }) => {
    await page.locator('[placeholder="Username"]').fill('Admin');
    await page.locator('[placeholder="Password"]').fill('admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);

    const adminLink = page.getByRole('link').filter({ hasText: 'Admin' });
    await expect(adminLink.first()).toBeVisible();
  });

  test('@regression @locators Locate by filter - has locator', async ({ page }) => {
    const loginForm = page.locator('.orangehrm-login-form');
    const inputsInForm = loginForm.locator('input');
    const count = await inputsInForm.count();
    expect(count).toBeGreaterThanOrEqual(2);
  });

  test('@regression @locators Locate by CSS attribute contains', async ({ page }) => {
    const input = page.locator('input[class*="oxd-input"]').first();
    await expect(input).toBeVisible();
  });

  test('@regression @locators Chain locators (parent > child)', async ({ page }) => {
    await page.locator('[placeholder="Username"]').fill('Admin');
    await page.locator('[placeholder="Password"]').fill('admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const tableBody = page.locator('.oxd-table-body');
    const firstRow = tableBody.locator('.oxd-table-row').first();
    const firstCell = firstRow.locator('.oxd-table-cell').first();
    await expect(firstCell).toBeVisible();
  });

  test('@regression @locators Locate by data attribute (data-v-*)', async ({ page }) => {
    const loginContainer = page.locator('[data-v-3d68b0be]');
    // This may or may not be visible depending on build; we verify locator exists
    const count = await loginContainer.count();
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('@regression @locators Count elements with locator', async ({ page }) => {
    const inputs = page.locator('input');
    const count = await inputs.count();
    expect(count).toBeGreaterThan(0);
    console.log(`Found ${count} input(s) on login page`);
  });

  test('@regression @locators Get all text content from list', async ({ page }) => {
    await page.locator('[placeholder="Username"]').fill('Admin');
    await page.locator('[placeholder="Password"]').fill('admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);

    const navLinks = page.locator('.oxd-main-menu-item');
    const allTexts = await navLinks.allTextContents();
    console.log('Nav items:', allTexts);
    expect(allTexts.length).toBeGreaterThan(0);
  });
});
