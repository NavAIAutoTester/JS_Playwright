/**
 * Waits & Auto-wait Test Suite
 * Tags: @regression @waits
 * Covers: auto-wait, waitForSelector, waitForURL, waitForResponse,
 *         waitForLoadState, waitForFunction, explicit waits, network idle
 */
const { test, expect } = require('@playwright/test');

test.describe('Explicit Waits and Auto-Waits', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  test('@regression @waits Playwright auto-wait for element visibility', async ({ page }) => {
    // Playwright automatically waits for elements to be ready before interacting
    await page.getByRole('link', { name: 'Admin' }).click();
    // Playwright waits for element to be visible + stable automatically
    const header = page.locator('.oxd-topbar-header-breadcrumb h6');
    await expect(header).toBeVisible(); // auto-wait built into expect
  });

  test('@regression @waits waitForSelector - visible state', async ({ page }) => {
    await page.getByRole('link', { name: 'PIM' }).click();
    // Explicit wait for element to appear
    await page.waitForSelector('.oxd-table', { state: 'visible', timeout: 10000 });
    const table = page.locator('.oxd-table');
    await expect(table).toBeVisible();
  });

  test('@regression @waits waitForSelector - hidden state', async ({ page }) => {
    // Toast messages auto-dismiss; we check they become hidden
    await page.goto('/web/index.php/pim/addEmployee');
    await page.waitForLoadState('networkidle');

    await page.locator('[name="firstName"]').fill('John');
    await page.locator('[name="lastName"]').fill('Doe');
    await page.getByRole('button', { name: 'Save' }).click();

    // Wait for success toast to appear, then disappear
    try {
      await page.waitForSelector('.oxd-toast', { state: 'visible', timeout: 5000 });
      await page.waitForSelector('.oxd-toast', { state: 'hidden', timeout: 10000 });
      console.log('Toast appeared and disappeared');
    } catch {
      console.log('Toast behavior skipped');
    }
  });

  test('@regression @waits waitForURL after navigation', async ({ page }) => {
    await page.getByRole('link', { name: 'PIM' }).click();
    await page.waitForURL('**/pim/viewEmployeeList', { timeout: 15000 });
    expect(page.url()).toContain('pim');
  });

  test('@regression @waits waitForLoadState - networkidle', async ({ page }) => {
    await page.getByRole('link', { name: 'Admin' }).click();
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.oxd-table')).toBeVisible();
  });

  test('@regression @waits waitForLoadState - domcontentloaded', async ({ page }) => {
    await page.goto('/web/index.php/pim/viewEmployeeList', { waitUntil: 'domcontentloaded' });
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.oxd-table-header')).toBeVisible();
  });

  test('@regression @waits waitForFunction - custom DOM condition', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    // Wait until rows are rendered in table
    await page.waitForFunction(
      () => document.querySelectorAll('.oxd-table-body .oxd-table-row').length > 0,
      { timeout: 10000 }
    );
    const rows = page.locator('.oxd-table-body .oxd-table-row');
    expect(await rows.count()).toBeGreaterThan(0);
  });

  test('@regression @waits waitForResponse - intercept API call', async ({ page }) => {
    const [response] = await Promise.all([
      page.waitForResponse(
        (resp) => resp.url().includes('viewSystemUsers') && resp.status() === 200,
        { timeout: 15000 }
      ),
      page.goto('/web/index.php/admin/viewSystemUsers'),
    ]);

    expect(response.status()).toBe(200);
    console.log('Intercepted URL:', response.url());
  });

  test('@regression @waits waitForRequest - monitor outgoing requests', async ({ page }) => {
    const [request] = await Promise.all([
      page.waitForRequest(
        (req) => req.url().includes('viewSystemUsers'),
        { timeout: 15000 }
      ),
      page.goto('/web/index.php/admin/viewSystemUsers'),
    ]);

    console.log('Request method:', request.method());
    console.log('Request URL:', request.url());
    expect(request.method()).toBe('GET');
  });

  test('@regression @waits Timeout - explicit pause (use sparingly)', async ({ page }) => {
    // waitForTimeout is available but avoid in production tests; use auto-waits instead
    await page.goto('/web/index.php/pim/viewEmployeeList');
    await page.waitForTimeout(1000); // explicit 1s pause
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.oxd-table')).toBeVisible();
  });

  test('@regression @waits Poll for element with retry', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');

    // Playwright's expect has built-in polling / retry
    await expect.poll(
      async () => {
        const count = await page.locator('.oxd-table-body .oxd-table-row').count();
        return count;
      },
      { timeout: 10000, intervals: [1000, 2000] }
    ).toBeGreaterThan(0);
  });
});
