/**
 * Dependency Tests / Serial Execution Suite
 * Tags: @regression @dependency
 * Covers: test.describe.serial, dependent test chains, shared state via project,
 *         beforeAll/afterAll lifecycle hooks
 */
const { test, expect } = require('@playwright/test');

/**
 * Dependency tests run SERIALLY - each test depends on the previous.
 * test.describe.serial ensures sequential execution and stops on failure.
 */
test.describe.serial('Dependent Test Chain - Employee Lifecycle', () => {
  // Shared state across serial tests (in-process memory)
  let createdEmployeeUrl = '';
  let employeeId = '';

  test.beforeAll(async ({ browser }) => {
    console.log('[BeforeAll] Setting up suite - browser ready');
  });

  test.afterAll(async () => {
    console.log('[AfterAll] Cleanup complete - employee lifecycle test done');
    console.log('[AfterAll] Last employee URL:', createdEmployeeUrl);
  });

  test('Step 1 - Login as Admin', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
    await expect(page).toHaveURL(/dashboard/);
    console.log('Step 1: Login successful');
  });

  test('Step 2 - Navigate to PIM', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
    await page.getByRole('link', { name: 'PIM' }).click();
    await page.waitForURL(/pim/);
    await expect(page).toHaveURL(/pim/);
    console.log('Step 2: PIM navigation successful');
  });

  test('Step 3 - Add new employee', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);

    await page.goto('/web/index.php/pim/addEmployee');
    await page.waitForLoadState('networkidle');

    const timestamp = Date.now();
    await page.locator('[name="firstName"]').fill('DependTest');
    await page.locator('[name="lastName"]').fill(`User${timestamp}`);
    await page.getByRole('button', { name: 'Save' }).click();
    await page.waitForURL(/viewPersonalDetails/);

    createdEmployeeUrl = page.url();
    const urlParts = page.url().split('/');
    employeeId = urlParts[urlParts.length - 1];
    console.log(`Step 3: Employee created. URL: ${createdEmployeeUrl}`);
    expect(createdEmployeeUrl).toContain('viewPersonalDetails');
  });

  test('Step 4 - Verify employee details page loaded', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);

    if (createdEmployeeUrl) {
      await page.goto(createdEmployeeUrl);
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveURL(/viewPersonalDetails/);
      console.log(`Step 4: Employee details page verified at: ${createdEmployeeUrl}`);
    } else {
      console.log('Step 4: Skipped - no employee URL from Step 3');
    }
  });
});

// ─── Lifecycle Hooks Demo ────────────────────────────────────────────────────

test.describe('Lifecycle Hooks - beforeEach / afterEach / beforeAll / afterAll', () => {
  let loginTime;

  test.beforeAll(async () => {
    loginTime = Date.now();
    console.log('[BeforeAll] Suite started at:', new Date(loginTime).toISOString());
  });

  test.afterAll(async () => {
    const duration = Date.now() - loginTime;
    console.log(`[AfterAll] Suite completed in ${duration}ms`);
  });

  test.beforeEach(async ({ page }, testInfo) => {
    console.log(`[BeforeEach] Starting: "${testInfo.title}"`);
    await page.goto('/web/index.php/auth/login');
  });

  test.afterEach(async ({ page }, testInfo) => {
    const status = testInfo.status;
    console.log(`[AfterEach] Finished: "${testInfo.title}" | Status: ${status}`);
    if (status === 'failed') {
      await page.screenshot({ path: `screenshots/failed-${testInfo.title.replace(/\s/g, '_')}.png` });
    }
  });

  test('@regression @dependency Lifecycle hook test A', async ({ page }) => {
    await expect(page).toHaveURL(/login/);
    console.log('Test A passed');
  });

  test('@regression @dependency Lifecycle hook test B', async ({ page }) => {
    await expect(page).toHaveURL(/login/);
    console.log('Test B passed');
  });

  test('@regression @dependency Lifecycle hook test C', async ({ page }) => {
    await expect(page).toHaveURL(/login/);
    console.log('Test C passed');
  });
});
