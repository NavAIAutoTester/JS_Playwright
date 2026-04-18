/**
 * Annotations and Tags Test Suite
 * Tags: @smoke @regression @sanity
 * Covers: test.skip, test.only, test.fixme, test.fail, annotations,
 *         test info, attach, describe.only, describe.skip, parametrize
 */
const { test, expect } = require('@playwright/test');

test.describe('Test Annotations and Tags', () => {
  // ─── Test Annotations ────────────────────────────────────────────────────

  test('@smoke @annotations Basic annotation with story and description', async ({ page }, testInfo) => {
    testInfo.annotations.push(
      { type: 'Story', description: 'TC_ANNOT_001 - Annotation Demo' },
      { type: 'Severity', description: 'Critical' },
      { type: 'Owner', description: 'navaneeth' }
    );

    await page.goto('/web/index.php/auth/login');
    await expect(page).toHaveURL(/login/);
    console.log('Test name:', testInfo.title);
    console.log('Test file:', testInfo.file);
  });

  test('@sanity @annotations Attach text file to report', async ({ page }, testInfo) => {
    await page.goto('/web/index.php/auth/login');

    const content = 'Login page was accessed at ' + new Date().toISOString();
    await testInfo.attach('login-access-log', {
      body: content,
      contentType: 'text/plain',
    });
    await expect(page).toHaveURL(/login/);
  });

  // ─── test.skip ────────────────────────────────────────────────────────────

  test('@regression @annotations test.skip - skip this test', async ({ page }) => {
    test.skip(true, 'This test is skipped intentionally for demo purposes');
    await page.goto('/');
  });

  test('@regression @annotations test.skip conditionally based on browser', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'Skipping on WebKit for demo');
    await page.goto('/web/index.php/auth/login');
    await expect(page).toHaveURL(/login/);
    console.log(`Running on: ${browserName}`);
  });

  // ─── test.fixme ───────────────────────────────────────────────────────────

  test('@regression @annotations test.fixme - mark as broken', async ({ page }) => {
    test.fixme(true, 'Known bug - waiting for fix in next sprint');
    // This will be skipped/marked in report
    await page.goto('/');
  });

  // ─── test.fail ────────────────────────────────────────────────────────────

  test('@regression @annotations test.fail - expected failure', async ({ page }) => {
    test.fail();
    // This assertion is intentionally wrong to demonstrate test.fail behavior
    await page.goto('/web/index.php/auth/login');
    await expect(page).toHaveURL(/definitely-not-login/);
  });

  // ─── test.slow ────────────────────────────────────────────────────────────

  test('@regression @annotations test.slow - triples timeout', async ({ page }) => {
    test.slow();
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
    await expect(page).toHaveURL(/dashboard/);
    console.log('test.slow() triples the configured timeout');
  });

  // ─── testInfo properties ─────────────────────────────────────────────────

  test('@regression @annotations Read testInfo properties', async ({ page, browserName }, testInfo) => {
    await page.goto('/web/index.php/auth/login');

    console.log('Test title:', testInfo.title);
    console.log('Test file:', testInfo.file);
    console.log('Browser:', browserName);
    console.log('Retry:', testInfo.retry);
    console.log('Parallelism index:', testInfo.parallelIndex);
    console.log('Worker index:', testInfo.workerIndex);
    console.log('Output dir:', testInfo.outputDir);

    expect(testInfo.title).toContain('testInfo');
  });

  // ─── Parameterized Tests ─────────────────────────────────────────────────

  const urls = [
    '/web/index.php/auth/login',
    '/web/index.php/auth/requestPasswordResetCode',
  ];

  for (const url of urls) {
    test(`@regression @annotations Parameterized - page loads: ${url}`, async ({ page }) => {
      await page.goto(url);
      await page.waitForLoadState('networkidle');
      await expect(page).toHaveURL(new RegExp(url.split('/').pop()));
      console.log(`Parameterized test passed for: ${url}`);
    });
  }
});

// ─── describe with beforeAll / afterAll ──────────────────────────────────────

test.describe.serial('Dependent tests (serial execution)', () => {
  let sharedData = {};

  test('@sanity @annotations Step 1 - Setup shared state', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    sharedData.timestamp = Date.now();
    sharedData.step1Done = true;
    console.log('Step 1 completed, timestamp:', sharedData.timestamp);
    expect(sharedData.step1Done).toBeTruthy();
  });

  test('@sanity @annotations Step 2 - Uses shared state from Step 1', async ({ page }) => {
    expect(sharedData.step1Done).toBeTruthy();
    console.log('Step 2 using timestamp from Step 1:', sharedData.timestamp);
    await page.goto('/web/index.php/auth/login');
    await expect(page).toHaveURL(/login/);
  });

  test('@sanity @annotations Step 3 - Final verification', async ({ page }) => {
    expect(sharedData.step1Done).toBeTruthy();
    console.log('All steps completed. Shared data:', JSON.stringify(sharedData));
    await page.goto('/web/index.php/auth/login');
    await expect(page).toHaveURL(/login/);
  });
});
