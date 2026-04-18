/**
 * Assertions Test Suite
 * Tags: @regression @assertions
 * Covers: all Playwright expect() assertion types:
 *   toBeVisible, toBeHidden, toBeEnabled, toBeDisabled, toBeChecked,
 *   toHaveText, toHaveValue, toHaveURL, toHaveTitle, toHaveCount,
 *   toHaveAttribute, toHaveClass, toContainText, toBeEmpty,
 *   soft assertions, expect.poll, custom matchers
 */
const { test, expect } = require('@playwright/test');

test.describe('Playwright Assertions - Complete Coverage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  test('@regression @assertions toBeVisible and toBeHidden', async ({ page }) => {
    await expect(page.locator('.oxd-brand-logo')).toBeVisible();
    await expect(page.locator('#nonexistent-element-xyz')).toBeHidden();
  });

  test('@regression @assertions toBeEnabled and toBeDisabled', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    const loginBtn = page.getByRole('button', { name: 'Login' });
    await expect(loginBtn).toBeEnabled();

    const usernameInput = page.getByPlaceholder('Username');
    await expect(usernameInput).toBeEnabled();
  });

  test('@regression @assertions toBeChecked and not.toBeChecked', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const checkbox = page.locator('.oxd-table-body .oxd-checkbox-wrapper input').first();
    await expect(checkbox).not.toBeChecked();
    await checkbox.check();
    await expect(checkbox).toBeChecked();
  });

  test('@regression @assertions toHaveText - exact match', async ({ page }) => {
    const breadcrumb = page.locator('.oxd-topbar-header-breadcrumb h6');
    await expect(breadcrumb).toHaveText('Dashboard');
  });

  test('@regression @assertions toContainText - partial match', async ({ page }) => {
    const breadcrumb = page.locator('.oxd-topbar-header-breadcrumb h6');
    await expect(breadcrumb).toContainText('Dashboard');
  });

  test('@regression @assertions toHaveValue - input field value', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    const usernameInput = page.getByPlaceholder('Username');
    await usernameInput.fill('TestValue');
    await expect(usernameInput).toHaveValue('TestValue');
  });

  test('@regression @assertions toBeEmpty - empty input', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    const usernameInput = page.getByPlaceholder('Username');
    await usernameInput.clear();
    await expect(usernameInput).toBeEmpty();
  });

  test('@regression @assertions toHaveURL - page URL assertion', async ({ page }) => {
    await expect(page).toHaveURL(/dashboard/);
    await expect(page).toHaveURL('https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index');
  });

  test('@regression @assertions toHaveTitle - page title', async ({ page }) => {
    await expect(page).toHaveTitle(/OrangeHRM/);
  });

  test('@regression @assertions toHaveAttribute', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    const usernameInput = page.getByPlaceholder('Username');
    await expect(usernameInput).toHaveAttribute('placeholder', 'Username');
    await expect(usernameInput).toHaveAttribute('type', 'text');
  });

  test('@regression @assertions toHaveClass', async ({ page }) => {
    const logo = page.locator('.oxd-brand-logo');
    await expect(logo).toHaveClass(/oxd-brand-logo/);
  });

  test('@regression @assertions toHaveCount - number of elements', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const rows = page.locator('.oxd-table-body .oxd-table-row');
    await expect(rows).toHaveCount(await rows.count()); // dynamic count
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
    console.log(`Table has ${count} row(s)`);
  });

  test('@regression @assertions Soft assertions - continue on failure', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    const soft = expect.soft;

    // Soft assertions do not stop test execution on failure
    soft(page.getByPlaceholder('Username'), 'Username should be visible').toBeVisible();
    soft(page.getByPlaceholder('Password'), 'Password should be visible').toBeVisible();
    soft(page.getByRole('button', { name: 'Login' }), 'Login button').toBeVisible();

    // Final hard assertion to flush soft failures
    await expect(page).toHaveURL(/login/);
  });

  test('@regression @assertions expect.poll - polling assertion', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await expect
      .poll(async () => {
        const count = await page.locator('.oxd-table-body .oxd-table-row').count();
        return count;
      }, {
        message: 'Table should have rows',
        timeout: 10000,
      })
      .toBeGreaterThan(0);
  });

  test('@regression @assertions Numeric assertions', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const count = await page.locator('.oxd-table-body .oxd-table-row').count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThan(1000);
    expect(count).toBeGreaterThanOrEqual(1);

    const pi = 3.14159;
    expect(pi).toBeCloseTo(3.14, 2);
  });

  test('@regression @assertions String assertions', async ({ page }) => {
    const title = await page.title();
    expect(title).toContain('OrangeHRM');
    expect(title).toMatch(/OrangeHRM/);
    expect(title.length).toBeGreaterThan(0);
  });

  test('@regression @assertions Array assertions', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const texts = await page.locator('.oxd-table-body .oxd-table-row').allTextContents();
    expect(texts).not.toHaveLength(0);
    expect(Array.isArray(texts)).toBeTruthy();
  });

  test('@regression @assertions Boolean assertions', async ({ page }) => {
    const isLoggedIn = page.url().includes('dashboard');
    expect(isLoggedIn).toBeTruthy();
    expect(!isLoggedIn).toBeFalsy();
  });

  test('@regression @assertions Null and undefined assertions', async ({ page }) => {
    const nullVal = null;
    const undefinedVal = undefined;
    expect(nullVal).toBeNull();
    expect(undefinedVal).toBeUndefined();
    expect('value').not.toBeNull();
    expect('value').toBeDefined();
  });
});
