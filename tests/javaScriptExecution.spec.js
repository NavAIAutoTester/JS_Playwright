/**
 * JavaScript Execution Test Suite
 * Tags: @regression @js
 * Covers: page.evaluate, page.evaluateHandle, exposing functions,
 *         modifying DOM, reading JS state, injecting scripts
 */
const { test, expect } = require('@playwright/test');

test.describe('JavaScript Execution via page.evaluate', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  test('@regression @js Get page title using JS', async ({ page }) => {
    const title = await page.evaluate(() => document.title);
    console.log('Page title via JS:', title);
    expect(title).toContain('OrangeHRM');
  });

  test('@regression @js Get current URL using JS', async ({ page }) => {
    const url = await page.evaluate(() => window.location.href);
    console.log('URL via JS:', url);
    expect(url).toContain('dashboard');
  });

  test('@regression @js Scroll to bottom using JS', async ({ page }) => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const scrollY = await page.evaluate(() => window.scrollY);
    console.log('Scroll Y position:', scrollY);
    expect(scrollY).toBeGreaterThanOrEqual(0);
  });

  test('@regression @js Scroll to top using JS', async ({ page }) => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.evaluate(() => window.scrollTo(0, 0));
    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBe(0);
  });

  test('@regression @js Highlight element using JS', async ({ page }) => {
    await page.evaluate(() => {
      const el = document.querySelector('.oxd-brand-logo');
      if (el) {
        el.style.border = '3px solid red';
        el.style.backgroundColor = 'yellow';
      }
    });
    const logo = page.locator('.oxd-brand-logo');
    await expect(logo).toBeVisible();
    console.log('Element highlighted with JS');
  });

  test('@regression @js Read element attribute using JS', async ({ page }) => {
    const href = await page.evaluate(() => {
      const link = document.querySelector('.oxd-brand-logo a');
      return link ? link.getAttribute('href') : null;
    });
    console.log('Logo link href:', href);
  });

  test('@regression @js Modify element text using JS', async ({ page }) => {
    await page.evaluate(() => {
      const h6 = document.querySelector('.oxd-topbar-header-breadcrumb h6');
      if (h6) h6.textContent = 'Modified By Playwright';
    });
    const modifiedText = await page.locator('.oxd-topbar-header-breadcrumb h6').textContent();
    expect(modifiedText).toContain('Modified By Playwright');
  });

  test('@regression @js Get element count using JS', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const rowCount = await page.evaluate(() => {
      return document.querySelectorAll('.oxd-table-body .oxd-table-row').length;
    });
    console.log('Row count via JS:', rowCount);
    expect(rowCount).toBeGreaterThanOrEqual(0);
  });

  test('@regression @js Pass arguments to evaluate', async ({ page }) => {
    const elementClass = '.oxd-brand-logo';
    const text = await page.evaluate((selector) => {
      const el = document.querySelector(selector);
      return el ? el.textContent.trim() : 'not found';
    }, elementClass);
    console.log('Text from evaluate with arg:', text);
  });

  test('@regression @js Evaluate returning object', async ({ page }) => {
    const info = await page.evaluate(() => ({
      title: document.title,
      url: window.location.href,
      userAgent: navigator.userAgent,
      windowWidth: window.innerWidth,
      windowHeight: window.innerHeight,
      scrollX: window.scrollX,
      scrollY: window.scrollY,
    }));
    console.log('Page info:', JSON.stringify(info, null, 2));
    expect(info.url).toContain('dashboard');
    expect(info.windowWidth).toBeGreaterThan(0);
  });

  test('@regression @js Click element via JS (bypass interactability check)', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.evaluate(() => {
      const btn = document.querySelector('.orangehrm-login-button');
      if (btn) btn.click();
    });
    await page.waitForTimeout(1000);
    // Since credentials are empty, just verify page reacts
    const isVisible = await page.locator('.orangehrm-login-form').isVisible();
    expect(isVisible).toBeTruthy();
  });

  test('@regression @js addInitScript - inject before page load', async ({ browser }) => {
    const context = await browser.newContext();
    // Inject a global variable before every page load
    await context.addInitScript(() => {
      window.__PLAYWRIGHT_TEST__ = true;
    });

    const page = await context.newPage();
    await page.goto('/web/index.php/auth/login');

    const isInjected = await page.evaluate(() => window.__PLAYWRIGHT_TEST__);
    expect(isInjected).toBe(true);
    console.log('Init script injected successfully');
    await context.close();
  });

  test('@regression @js evaluateHandle to get DOM element handle', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    const handle = await page.evaluateHandle(() => document.querySelector('[placeholder="Username"]'));
    const tagName = await page.evaluate((el) => el.tagName, handle);
    console.log('Element tag:', tagName);
    expect(tagName).toBe('INPUT');
    await handle.dispose();
  });

  test('@regression @js exposeFunction - call Node.js from browser', async ({ page }) => {
    await page.exposeFunction('computeSum', (a, b) => a + b);
    const result = await page.evaluate(async () => {
      return await window.computeSum(10, 20);
    });
    expect(result).toBe(30);
    console.log('exposeFunction result:', result);
  });
});
