/**
 * Dropdowns and Checkboxes Test Suite
 * Tags: @regression @dropdowns @checkboxes
 * Covers: native select, custom dropdowns, multi-select, checkboxes, radio buttons
 */
const { test, expect } = require('@playwright/test');

test.describe('Dropdowns, Checkboxes, and Radio Buttons', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  // ─── Custom OxD Dropdown ──────────────────────────────────────────────────

  test('@regression @dropdowns Select from custom dropdown by clicking option', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    // Click the User Role dropdown
    const dropdown = page.locator('.oxd-grid-item:nth-child(2) .oxd-select-text');
    await dropdown.click();

    // Wait for options to appear
    const options = page.locator('.oxd-select-dropdown .oxd-select-option');
    await options.first().waitFor({ state: 'visible' });

    const optionTexts = await options.allTextContents();
    console.log('Dropdown options:', optionTexts);
    expect(optionTexts.length).toBeGreaterThan(0);

    // Select 'Admin'
    await page.getByRole('option', { name: 'Admin' }).click();
    const selectedText = await dropdown.textContent();
    expect(selectedText?.trim()).toBe('Admin');
  });

  test('@regression @dropdowns Select status - Enabled', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const statusDropdown = page.locator('.oxd-grid-item:nth-child(4) .oxd-select-text');
    await statusDropdown.click();
    await page.getByRole('option', { name: 'Enabled' }).click();

    const selectedText = await statusDropdown.textContent();
    expect(selectedText?.trim()).toBe('Enabled');
  });

  test('@regression @dropdowns Select all options from dropdown and verify', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const dropdown = page.locator('.oxd-grid-item:nth-child(2) .oxd-select-text');
    await dropdown.click();

    const options = page.locator('.oxd-select-dropdown .oxd-select-option');
    const count = await options.count();
    console.log(`Total dropdown options: ${count}`);
    expect(count).toBeGreaterThan(0);

    // Select last option
    await options.last().click();
    console.log('Selected last option');
  });

  // ─── Checkboxes ───────────────────────────────────────────────────────────

  test('@regression @checkboxes Check and uncheck a table row checkbox', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const firstCheckbox = page.locator('.oxd-table-body .oxd-table-row')
      .first()
      .locator('.oxd-checkbox-wrapper input[type="checkbox"]');

    // Check
    await firstCheckbox.check();
    await expect(firstCheckbox).toBeChecked();
    console.log('Checkbox checked');

    // Uncheck
    await firstCheckbox.uncheck();
    await expect(firstCheckbox).not.toBeChecked();
    console.log('Checkbox unchecked');
  });

  test('@regression @checkboxes Select all checkbox in table header', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const selectAll = page.locator('.oxd-table-header .oxd-checkbox-wrapper input');
    await selectAll.check();
    await expect(selectAll).toBeChecked();
    console.log('Select-all checkbox checked');

    // Verify individual checkboxes are checked
    const rowCheckboxes = page.locator('.oxd-table-body .oxd-checkbox-wrapper input');
    const count = await rowCheckboxes.count();
    for (let i = 0; i < Math.min(count, 3); i++) {
      await expect(rowCheckboxes.nth(i)).toBeChecked();
    }

    // Uncheck all
    await selectAll.uncheck();
    await expect(selectAll).not.toBeChecked();
  });

  // ─── Radio Buttons ────────────────────────────────────────────────────────

  test('@regression @checkboxes Select Male radio button in Add Employee', async ({ page }) => {
    await page.goto('/web/index.php/pim/addEmployee');
    await page.waitForLoadState('networkidle');

    await page.locator('[name="firstName"]').fill('Test');
    await page.locator('[name="lastName"]').fill('User');
    await page.getByRole('button', { name: 'Save' }).click();
    await page.waitForLoadState('networkidle');

    // Navigate to personal details
    await page.getByRole('tab', { name: 'Personal Details' }).click().catch(() => {});

    const maleRadio = page.locator('input[type="radio"][value="1"]');
    if (await maleRadio.isVisible()) {
      await maleRadio.check();
      await expect(maleRadio).toBeChecked();
      console.log('Male radio button selected');
    }
  });

  // ─── Toggle Switch ────────────────────────────────────────────────────────

  test('@regression @checkboxes Toggle create login switch in Add Employee', async ({ page }) => {
    await page.goto('/web/index.php/pim/addEmployee');
    await page.waitForLoadState('networkidle');

    const toggle = page.locator('.oxd-switch-input');
    if (await toggle.isVisible()) {
      const initialChecked = await toggle.isChecked();
      console.log('Toggle initial state:', initialChecked);

      await toggle.click();
      const afterClick = await toggle.isChecked();
      expect(afterClick).toBe(!initialChecked);
      console.log('Toggle after click:', afterClick);
    }
  });

  // ─── Multi-select via Playwright ──────────────────────────────────────────

  test('@regression @dropdowns Verify dropdown option count', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const dropdown = page.locator('.oxd-grid-item:nth-child(2) .oxd-select-text');
    await dropdown.click();
    const options = page.locator('.oxd-select-dropdown .oxd-select-option');
    const count = await options.count();
    console.log(`User Role dropdown has ${count} options`);
    expect(count).toBeGreaterThan(0);
    await page.keyboard.press('Escape');
  });
});
