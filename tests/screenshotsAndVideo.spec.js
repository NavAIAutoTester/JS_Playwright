/**
 * Screenshots and Video Recording Test Suite
 * Tags: @regression @screenshots
 * Covers: full-page screenshot, element screenshot, video via config,
 *         screenshot comparison, clipping
 */
const { test, expect } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

test.describe('Screenshots and Video Recording', () => {
  const screenshotDir = path.resolve('screenshots');

  test.beforeAll(async () => {
    if (!fs.existsSync(screenshotDir)) {
      fs.mkdirSync(screenshotDir, { recursive: true });
    }
  });

  test.beforeEach(async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  test('@regression @screenshots Full page screenshot', async ({ page }) => {
    const filePath = path.join(screenshotDir, 'dashboard-full.png');
    await page.screenshot({ path: filePath, fullPage: true });
    expect(fs.existsSync(filePath)).toBeTruthy();
    console.log('Full-page screenshot saved:', filePath);
  });

  test('@regression @screenshots Viewport-only screenshot', async ({ page }) => {
    const filePath = path.join(screenshotDir, 'dashboard-viewport.png');
    await page.screenshot({ path: filePath, fullPage: false });
    expect(fs.existsSync(filePath)).toBeTruthy();
    console.log('Viewport screenshot saved:', filePath);
  });

  test('@regression @screenshots Element screenshot', async ({ page }) => {
    const filePath = path.join(screenshotDir, 'logo-element.png');
    const logo = page.locator('.oxd-brand-logo');
    await logo.screenshot({ path: filePath });
    expect(fs.existsSync(filePath)).toBeTruthy();
    console.log('Element screenshot saved:', filePath);
  });

  test('@regression @screenshots Screenshot with clipping', async ({ page }) => {
    const filePath = path.join(screenshotDir, 'clipped.png');
    await page.screenshot({
      path: filePath,
      clip: { x: 0, y: 0, width: 400, height: 200 },
    });
    expect(fs.existsSync(filePath)).toBeTruthy();
    console.log('Clipped screenshot saved:', filePath);
  });

  test('@regression @screenshots Screenshot on test failure (via attach)', async ({ page }, testInfo) => {
    const filePath = path.join(screenshotDir, 'attached-screenshot.png');
    await page.screenshot({ path: filePath, fullPage: true });

    // Attach screenshot to Playwright HTML report
    await testInfo.attach('dashboard-screenshot', {
      path: filePath,
      contentType: 'image/png',
    });
    expect(fs.existsSync(filePath)).toBeTruthy();
  });

  test('@regression @screenshots Screenshot of PIM page', async ({ page }) => {
    await page.goto('/web/index.php/pim/viewEmployeeList');
    await page.waitForLoadState('networkidle');

    const filePath = path.join(screenshotDir, 'pim-employee-list.png');
    await page.screenshot({ path: filePath, fullPage: true });
    expect(fs.existsSync(filePath)).toBeTruthy();
    console.log('PIM screenshot saved:', filePath);
  });

  test('@regression @screenshots Screenshot with omit background (transparent)', async ({ page }) => {
    const filePath = path.join(screenshotDir, 'transparent-bg.png');
    await page.screenshot({ path: filePath, omitBackground: true });
    expect(fs.existsSync(filePath)).toBeTruthy();
    console.log('Transparent background screenshot saved:', filePath);
  });

  test('@regression @screenshots Video recording note', async ({ page }) => {
    // Video recording is configured globally in playwright.config.js
    // Set `video: 'on'` or `video: 'retain-on-failure'` in the config use block
    // Videos are saved to test-results/ folder automatically

    await page.goto('/web/index.php/pim/viewEmployeeList');
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: 'Add' }).click();
    await page.waitForLoadState('networkidle');
    await page.goBack();
    await page.waitForLoadState('networkidle');

    console.log('Test recorded as video (check test-results/ if video:on in config)');
    await expect(page).toHaveURL(/pim/);
  });

  test('@regression @screenshots Capture screenshots in a loop (each step)', async ({ page }, testInfo) => {
    const steps = [
      { name: 'login', url: '/web/index.php/auth/login' },
      { name: 'pim', url: '/web/index.php/pim/viewEmployeeList' },
      { name: 'admin', url: '/web/index.php/admin/viewSystemUsers' },
    ];

    for (const step of steps) {
      await page.goto(step.url);
      await page.waitForLoadState('networkidle');
      const filePath = path.join(screenshotDir, `step-${step.name}.png`);
      await page.screenshot({ path: filePath, fullPage: true });
      await testInfo.attach(`step-${step.name}`, {
        path: filePath,
        contentType: 'image/png',
      });
      console.log(`Screenshot captured: ${filePath}`);
    }
  });
});
