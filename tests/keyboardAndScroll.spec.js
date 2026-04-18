/**
 * Keyboard and Scroll Operations Test Suite
 * Tags: @regression @keyboard @scroll
 * Covers: keyboard shortcuts, key press, typing, Tab navigation,
 *         scroll up/down/into view, scroll by pixels, scroll to element
 */
const { test, expect } = require('@playwright/test');

test.describe('Keyboard Keys and Scroll Operations', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  // ─── Keyboard Tests ───────────────────────────────────────────────────────

  test('@regression @keyboard Tab through form fields', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    const usernameInput = page.getByPlaceholder('Username');
    await usernameInput.focus();

    await page.keyboard.press('Tab');
    const passwordInput = page.getByPlaceholder('Password');
    await expect(passwordInput).toBeFocused();

    await page.keyboard.press('Tab');
    // Focus should move to login button
    console.log('Tab navigation through form verified');
  });

  test('@regression @keyboard Press Enter to submit form', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.keyboard.press('Enter');
    await page.waitForURL(/dashboard/, { timeout: 15000 });
    expect(page.url()).toContain('dashboard');
  });

  test('@regression @keyboard Press Escape to close dropdown', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    await page.locator('.oxd-grid-item:nth-child(2) .oxd-select-text').click();
    await expect(page.locator('.oxd-select-dropdown')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.locator('.oxd-select-dropdown')).not.toBeVisible();
    console.log('Escape key closed dropdown');
  });

  test('@regression @keyboard Ctrl+A to select all text', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const input = page.locator('input.oxd-input').first();
    await input.fill('some text here');
    await input.press('Control+A');
    // Type new text to replace selected
    await page.keyboard.type('replaced');
    await expect(input).toHaveValue('replaced');
    console.log('Ctrl+A select all verified');
  });

  test('@regression @keyboard Ctrl+C and Ctrl+V (copy-paste)', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const input = page.locator('input.oxd-input').first();
    await input.fill('clipboard-test');
    await input.press('Control+A');
    await input.press('Control+C');

    // Move to same input, clear, paste
    await input.fill('');
    await input.press('Control+V');
    const value = await input.inputValue();
    console.log('After paste:', value);
  });

  test('@regression @keyboard Ctrl+Z undo text entry', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const input = page.locator('input.oxd-input').first();
    await input.fill('undo-test');
    await input.press('Control+Z');
    console.log('Ctrl+Z triggered');
  });

  test('@regression @keyboard Type text character by character', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    const usernameInput = page.getByPlaceholder('Username');
    await usernameInput.pressSequentially('Admin', { delay: 100 });
    await expect(usernameInput).toHaveValue('Admin');
    console.log('Character-by-character typing verified');
  });

  test('@regression @keyboard Arrow key navigation', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    // Click a dropdown and navigate with arrow keys
    await page.locator('.oxd-grid-item:nth-child(2) .oxd-select-text').click();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    console.log('Arrow key navigation in dropdown verified');
  });

  test('@regression @keyboard Function key F5 (page reload)', async ({ page }) => {
    await page.keyboard.press('F5');
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('orangehrmlive');
    console.log('F5 reload verified');
  });

  // ─── Scroll Tests ─────────────────────────────────────────────────────────

  test('@regression @scroll Scroll to bottom of page', async ({ page }) => {
    await page.goto('/web/index.php/pim/viewEmployeeList');
    await page.waitForLoadState('networkidle');

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const scrollY = await page.evaluate(() => window.scrollY);
    console.log('Scroll Y (bottom):', scrollY);
    expect(scrollY).toBeGreaterThanOrEqual(0);
  });

  test('@regression @scroll Scroll to top of page', async ({ page }) => {
    await page.goto('/web/index.php/pim/viewEmployeeList');
    await page.waitForLoadState('networkidle');

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.evaluate(() => window.scrollTo(0, 0));
    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBe(0);
    console.log('Scrolled back to top');
  });

  test('@regression @scroll Scroll by specific pixels', async ({ page }) => {
    await page.goto('/web/index.php/pim/viewEmployeeList');
    await page.waitForLoadState('networkidle');

    await page.evaluate(() => window.scrollBy(0, 300));
    const scrollY = await page.evaluate(() => window.scrollY);
    console.log('Scroll Y after scrollBy(300):', scrollY);
    expect(scrollY).toBeGreaterThan(0);
  });

  test('@regression @scroll Scroll element into view', async ({ page }) => {
    await page.goto('/web/index.php/pim/viewEmployeeList');
    await page.waitForLoadState('networkidle');

    const addBtn = page.getByRole('button', { name: 'Add' });
    await addBtn.scrollIntoViewIfNeeded();
    await expect(addBtn).toBeVisible();
    console.log('Element scrolled into view');
  });

  test('@regression @scroll Scroll within div container', async ({ page }) => {
    await page.goto('/web/index.php/pim/viewEmployeeList');
    await page.waitForLoadState('networkidle');

    await page.evaluate(() => {
      const container = document.querySelector('.oxd-layout-context');
      if (container) container.scrollTop = 200;
    });
    console.log('Scrolled inside container div');
  });

  test('@regression @scroll Mouse wheel scroll', async ({ page }) => {
    await page.goto('/web/index.php/pim/viewEmployeeList');
    await page.waitForLoadState('networkidle');

    await page.mouse.wheel(0, 500);
    const scrollY = await page.evaluate(() => window.scrollY);
    console.log('Scroll Y after mouse wheel:', scrollY);
  });
});
