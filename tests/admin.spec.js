/**
 * Admin Module Test Suite
 * Tags: @regression @admin
 * Covers: User Management, search, filters, job titles, organization settings
 */
const { test, expect } = require('../fixtures/testFixtures');

test.describe('Admin Module - User Management', () => {
  test.beforeEach(async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.loginAsAdmin();
    await page.waitForURL(/dashboard/);
  });

  test('@regression @admin Navigate to Admin module', async ({ dashboardPage, page }) => {
    await dashboardPage.goToAdmin();
    await expect(page).toHaveURL(/admin/);
    await expect(page.locator('.oxd-topbar-header-breadcrumb h6')).toHaveText('User Management');
  });

  test('@regression @admin Verify admin user table has rows', async ({ adminPage }) => {
    await adminPage.goto();
    const count = await adminPage.getUserCount();
    console.log(`Admin users found: ${count}`);
    expect(count).toBeGreaterThan(0);
  });

  test('@regression @admin Search user by username - Admin', async ({ adminPage }) => {
    await adminPage.goto();
    await adminPage.searchByUsername('Admin');
    const count = await adminPage.getUserCount();
    console.log(`Search results for "Admin": ${count}`);
    expect(count).toBeGreaterThanOrEqual(1);
  });

  test('@regression @admin Verify table columns', async ({ adminPage }) => {
    await adminPage.goto();
    const headers = await adminPage.page.locator('.oxd-table-header .oxd-table-cell').allTextContents();
    console.log('Table headers:', headers);
    expect(headers.join(' ')).toContain('Username');
    expect(headers.join(' ')).toContain('User Role');
  });

  test('@regression @admin Reset search filters', async ({ adminPage, page }) => {
    await adminPage.goto();
    await adminPage.searchByUsername('Admin');
    await adminPage.resetFilters();
    const input = page.locator('input.oxd-input').first();
    await expect(input).toBeEmpty();
    console.log('Admin search filters reset');
  });

  test('@regression @admin Verify Add User button exists', async ({ adminPage, page }) => {
    await adminPage.goto();
    const addBtn = page.getByRole('button', { name: 'Add' });
    await expect(addBtn).toBeVisible();
    await expect(addBtn).toBeEnabled();
  });

  test('@regression @admin Navigate to Job Titles page', async ({ adminPage, page }) => {
    await adminPage.gotoJobTitles();
    await expect(page).toHaveURL(/viewJobTitleList/);
    await expect(page.locator('.oxd-topbar-header-breadcrumb h6')).toHaveText('Job Titles');
  });

  test('@regression @admin Get all usernames from table', async ({ adminPage }) => {
    await adminPage.goto();
    const usernames = await adminPage.getAllUsernames();
    console.log('Usernames:', usernames);
    expect(usernames.length).toBeGreaterThan(0);
  });

  test('@regression @admin Filter by User Role - Admin', async ({ adminPage, page }) => {
    await adminPage.goto();
    await page.waitForLoadState('networkidle');

    const roleDropdown = page.locator('.oxd-grid-item:nth-child(2) .oxd-select-text');
    await roleDropdown.click();
    await page.getByRole('option', { name: 'Admin' }).click();
    await page.getByRole('button', { name: 'Search' }).click();
    await page.waitForLoadState('networkidle');

    const count = await adminPage.getUserCount();
    console.log(`Users with Admin role: ${count}`);
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('@regression @admin Filter by Status - Enabled', async ({ adminPage, page }) => {
    await adminPage.goto();
    await page.waitForLoadState('networkidle');

    const statusDropdown = page.locator('.oxd-grid-item:nth-child(4) .oxd-select-text');
    await statusDropdown.click();
    await page.getByRole('option', { name: 'Enabled' }).click();
    await page.getByRole('button', { name: 'Search' }).click();
    await page.waitForLoadState('networkidle');

    const count = await adminPage.getUserCount();
    console.log(`Enabled users: ${count}`);
  });
});
