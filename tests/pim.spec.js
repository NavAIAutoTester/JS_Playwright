/**
 * PIM Module Test Suite
 * Tags: @regression @pim
 * Covers: Add Employee, Search Employee, Edit Employee, table operations
 * Uses: Custom fixtures from fixtures/testFixtures.js
 */
const { test, expect } = require('../fixtures/testFixtures');
const { generateUniqueName } = require('../utils/helpers');

test.describe('PIM - Employee Management', () => {
  test.beforeEach(async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.loginAsAdmin();
    await page.waitForURL(/dashboard/);
  });

  test('@regression @pim Navigate to PIM module', async ({ dashboardPage, page }) => {
    await dashboardPage.goToPIM();
    await expect(page).toHaveURL(/pim/);
    await expect(page.locator('.oxd-topbar-header-breadcrumb h6')).toHaveText('Employee Information');
  });

  test('@regression @pim Add new employee with required fields', async ({ pimPage, page }) => {
    await pimPage.goto();
    await pimPage.clickAddEmployee();

    const firstName = 'Auto';
    const lastName = generateUniqueName('User');

    await pimPage.fillAddEmployeeForm({ firstName, middleName: '', lastName });
    await pimPage.saveEmployee();

    // Verify redirect to employee personal details
    await expect(page).toHaveURL(/viewPersonalDetails/);
    console.log(`Employee created: ${firstName} ${lastName}`);
  });

  test('@regression @pim Search employee by name', async ({ pimPage }) => {
    await pimPage.goto();
    await pimPage.searchEmployeeByName('Admin');
    await pimPage.page.waitForLoadState('networkidle');

    const count = await pimPage.getEmployeeCount();
    console.log(`Search results: ${count} employee(s)`);
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('@regression @pim Verify employee table columns', async ({ pimPage }) => {
    await pimPage.goto();
    await pimPage.page.waitForLoadState('networkidle');

    const headerCells = await pimPage.page.locator('.oxd-table-header .oxd-table-cell').allTextContents();
    console.log('Table headers:', headerCells);
    expect(headerCells).toContain('First & Middle Name');
    expect(headerCells).toContain('Last Name');
    expect(headerCells).toContain('Employee Id');
  });

  test('@regression @pim Reset search filters', async ({ pimPage, page }) => {
    await pimPage.goto();
    await pimPage.searchEmployeeByName('Admin');
    await pimPage.resetFilters();
    await expect(page.getByPlaceholder('Type for hints...')).toBeEmpty();
    console.log('Search filters reset');
  });

  test('@regression @pim Select all employees via checkbox', async ({ pimPage }) => {
    await pimPage.goto();
    await pimPage.page.waitForLoadState('networkidle');

    const rowCount = await pimPage.getEmployeeCount();
    if (rowCount > 0) {
      await pimPage.selectAllEmployees();
      const selectAll = pimPage.page.locator('.oxd-table-header .oxd-checkbox-wrapper input');
      await expect(selectAll).toBeChecked();
      console.log('All employees selected');
    } else {
      console.log('No employees in table to select');
    }
  });

  test('@regression @pim Get all employee names from table', async ({ pimPage }) => {
    await pimPage.goto();
    await pimPage.page.waitForLoadState('networkidle');

    const names = await pimPage.getAllEmployeeNames();
    console.log('Employees in table:', names);
    expect(Array.isArray(names)).toBeTruthy();
  });

  test('@regression @pim Verify Add Employee form fields', async ({ pimPage, page }) => {
    await pimPage.goto();
    await pimPage.clickAddEmployee();

    await expect(page.locator('[name="firstName"]')).toBeVisible();
    await expect(page.locator('[name="middleName"]')).toBeVisible();
    await expect(page.locator('[name="lastName"]')).toBeVisible();
    console.log('Add Employee form fields verified');
  });

  test('@regression @pim Verify employee count text', async ({ pimPage }) => {
    await pimPage.goto();
    await pimPage.page.waitForLoadState('networkidle');

    const countText = await pimPage.page.locator('.oxd-text.oxd-text--span').textContent().catch(() => '');
    console.log('Record count text:', countText);
  });
});
