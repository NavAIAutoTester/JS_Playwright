/**
 * Custom Matchers and Advanced Assertions Test Suite
 * Tags: @regression @matchers
 *
 * Covers:
 *  - expect.extend()                 → add custom matcher functions
 *  - Custom DOM matchers              → toBeInViewport, toHaveBackgroundColor
 *  - expect.soft()                   → non-blocking multi-assertion
 *  - expect.poll()                   → retry until condition is met
 *  - Chained custom matchers         → reusable business-rule assertions
 *  - toMatchSnapshot()               → visual / text snapshot comparison
 *  - Conditional assertions          → test data-driven expect
 *  - Async custom matchers           → awaiting page state in matcher
 */

const { test, expect } = require('@playwright/test');

// ─── Register Custom Matchers (globally for this file) ────────────────────────

expect.extend({
  /**
   * Custom: toBeInViewport(page)
   * Checks if a locator's element is within the browser viewport.
   */
  async toBeInViewport(locator) {
    const box = await locator.boundingBox();
    const viewport = locator.page().viewportSize();

    if (!box || !viewport) {
      return {
        pass: false,
        message: () => 'Could not get bounding box or viewport size',
      };
    }

    const inViewport =
      box.x >= 0 &&
      box.y >= 0 &&
      box.x + box.width <= viewport.width &&
      box.y + box.height <= viewport.height;

    return {
      pass: inViewport,
      message: () =>
        inViewport
          ? `Expected element NOT to be in viewport but it was at (${Math.round(box.x)}, ${Math.round(box.y)})`
          : `Expected element to be in viewport but it was at (${Math.round(box.x)}, ${Math.round(box.y)}) with size ${Math.round(box.width)}×${Math.round(box.height)}`,
    };
  },

  /**
   * Custom: toHaveBackgroundColor(expectedColor)
   * Checks if an element has the specified computed background color.
   */
  async toHaveBackgroundColor(locator, expectedColor) {
    const actualColor = await locator.evaluate(
      (el) => window.getComputedStyle(el).backgroundColor
    );
    const pass = actualColor === expectedColor;
    return {
      pass,
      message: () =>
        pass
          ? `Expected background to NOT be "${expectedColor}" but it was`
          : `Expected background "${actualColor}" to equal "${expectedColor}"`,
    };
  },

  /**
   * Custom: toHaveTextTrimmed(expectedText)
   * Checks text content after trimming whitespace.
   */
  async toHaveTextTrimmed(locator, expectedText) {
    const actual = (await locator.textContent())?.trim() ?? '';
    const pass = actual === expectedText;
    return {
      pass,
      message: () =>
        pass
          ? `Expected trimmed text NOT to be "${expectedText}" but it was`
          : `Expected trimmed text "${actual}" to equal "${expectedText}"`,
    };
  },

  /**
   * Custom: toHaveAttributeContaining(attrName, partialValue)
   * Checks if an element's attribute contains a substring.
   */
  async toHaveAttributeContaining(locator, attrName, partialValue) {
    const actual = await locator.getAttribute(attrName);
    const pass = (actual ?? '').includes(partialValue);
    return {
      pass,
      message: () =>
        pass
          ? `Expected ${attrName}="${actual}" to NOT contain "${partialValue}"`
          : `Expected ${attrName}="${actual}" to contain "${partialValue}"`,
    };
  },

  /**
   * Custom: toHaveCountGreaterThan(n)
   * Checks if a locator matches more than n elements.
   */
  async toHaveCountGreaterThan(locator, n) {
    const count = await locator.count();
    const pass = count > n;
    return {
      pass,
      message: () =>
        pass
          ? `Expected count ${count} NOT to be greater than ${n}`
          : `Expected count ${count} to be greater than ${n}`,
    };
  },

  /**
   * Custom: toBeLoggedIn(page)
   * Business rule: checks if user is authenticated (on dashboard URL).
   */
  async toBeLoggedIn(page) {
    const url = page.url();
    const pass = url.includes('/dashboard') || url.includes('/pim') || url.includes('/admin');
    return {
      pass,
      message: () =>
        pass
          ? `Expected page NOT to be logged in but URL was: ${url}`
          : `Expected page to be logged in (dashboard URL), but current URL is: ${url}`,
    };
  },

  /**
   * Custom: toBeValidEmail(received)
   * Value-based matcher (not locator-based).
   */
  toBeValidEmail(received) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const pass = emailRegex.test(received);
    return {
      pass,
      message: () =>
        pass
          ? `Expected "${received}" NOT to be a valid email`
          : `Expected "${received}" to be a valid email address`,
    };
  },

  /**
   * Custom: toBeWithinRange(received, min, max)
   * Value-based range assertion.
   */
  toBeWithinRange(received, min, max) {
    const pass = received >= min && received <= max;
    return {
      pass,
      message: () =>
        pass
          ? `Expected ${received} NOT to be within [${min}, ${max}]`
          : `Expected ${received} to be within [${min}, ${max}]`,
    };
  },
});

// ─── Test Suite Using Custom Matchers ─────────────────────────────────────────

test.describe('Custom Matchers in Action', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');
  });

  /**
   * TC-CM-01
   * toBeInViewport — verify login button is visible in current viewport.
   */
  test('@regression @matchers Custom: toBeInViewport — login button', async ({ page }) => {
    const loginBtn = page.getByRole('button', { name: 'Login' });
    await loginBtn.scrollIntoViewIfNeeded();
    await expect(loginBtn).toBeInViewport();
    console.log('Login button confirmed in viewport via custom matcher');
  });

  /**
   * TC-CM-02
   * toHaveTextTrimmed — verify trimmed text in breadcrumb after login.
   */
  test('@regression @matchers Custom: toHaveTextTrimmed — dashboard header', async ({ page }) => {
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);

    const header = page.locator('.oxd-topbar-header-breadcrumb h6');
    await expect(header).toHaveTextTrimmed('Dashboard');
    console.log('Trimmed text assertion passed');
  });

  /**
   * TC-CM-03
   * toHaveAttributeContaining — verify logo image src contains expected path.
   */
  test('@regression @matchers Custom: toHaveAttributeContaining — logo src', async ({ page }) => {
    const logo = page.locator('.oxd-brand-logo img');
    await expect(logo).toHaveAttributeContaining('src', 'orange');
    console.log('Logo src attribute contains "orange"');
  });

  /**
   * TC-CM-04
   * toHaveCountGreaterThan — verify multiple elements exist.
   */
  test('@regression @matchers Custom: toHaveCountGreaterThan — inputs on login page', async ({ page }) => {
    const inputs = page.locator('input');
    await expect(inputs).toHaveCountGreaterThan(0);
    console.log('Custom count matcher: inputs > 0 ✓');
  });

  /**
   * TC-CM-05
   * toBeLoggedIn — business rule custom matcher.
   */
  test('@regression @matchers Custom: toBeLoggedIn — after successful login', async ({ page }) => {
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);

    await expect(page).toBeLoggedIn();
    console.log('Custom toBeLoggedIn matcher passed');
  });

  /**
   * TC-CM-06
   * toBeValidEmail — value-based custom matcher.
   */
  test('@regression @matchers Custom: toBeValidEmail — value assertion', async ({ page }) => {
    expect('navaneeth@example.com').toBeValidEmail();
    expect('invalid-email').not.toBeValidEmail();
    expect('user@domain.co.uk').toBeValidEmail();
    expect('@missinguser.com').not.toBeValidEmail();
    console.log('Email validation custom matcher passed');
  });

  /**
   * TC-CM-07
   * toBeWithinRange — numeric range assertion.
   */
  test('@regression @matchers Custom: toBeWithinRange — page load metrics', async ({ page }) => {
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);

    const rowCount = await page.locator('.oxd-main-menu-item').count();
    console.log(`Nav items: ${rowCount}`);
    expect(rowCount).toBeWithinRange(5, 20);
    console.log('Row count within range [5, 20] ✓');
  });
});

// ─── Built-in Advanced Assertions ────────────────────────────────────────────

test.describe('Advanced Built-in Assertions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  /**
   * TC-CM-08
   * Soft assertions — all checked, failures reported together at end.
   */
  test('@regression @matchers Soft assertions — multiple checks without stopping', async ({ page }) => {
    const softExpect = expect.configure({ soft: true });

    softExpect(page.locator('.oxd-brand-logo')).toBeVisible();
    softExpect(page.locator('.oxd-topbar-header-breadcrumb h6')).toHaveText('Dashboard');
    softExpect(page.locator('.oxd-main-menu')).toBeVisible();
    softExpect(page.locator('.oxd-userdropdown')).toBeVisible();
    softExpect(page.locator('.nonexistent-element-for-demo')).toBeHidden();

    // Hard assertion at end to report accumulated soft failures
    await expect(page).toHaveURL(/dashboard/);
    console.log('All soft assertions evaluated (failures aggregated)');
  });

  /**
   * TC-CM-09
   * expect.poll — retry assertion with custom intervals and timeout.
   */
  test('@regression @matchers expect.poll — wait for dynamic row count', async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/admin/viewSystemUsers');

    const rowCount = await expect
      .poll(
        async () => {
          const count = await page.locator('.oxd-table-body .oxd-table-row').count();
          console.log('Polling row count:', count);
          return count;
        },
        {
          message: 'Admin users table should load within 15s',
          timeout: 15000,
          intervals: [500, 1000, 2000],
        }
      )
      .toBeGreaterThan(0);

    console.log('Row count via expect.poll:', rowCount);
  });

  /**
   * TC-CM-10
   * Snapshot assertion — toMatchSnapshot() for text content regression testing.
   */
  test('@regression @matchers toMatchSnapshot — text snapshot of nav menu', async ({ page }) => {
    const navItems = await page.locator('.oxd-main-menu-item').allTextContents();
    const snapshot = navItems.map((t) => t.trim()).join('\n');
    console.log('Nav items snapshot:\n' + snapshot);

    // First run creates snapshot; subsequent runs compare
    expect(snapshot).toMatchSnapshot('nav-menu-items.txt');
  });

  /**
   * TC-CM-11
   * toMatchSnapshot — page screenshot visual regression.
   */
  test('@regression @matchers toMatchSnapshot — dashboard screenshot regression', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    // First run creates baseline; subsequent runs compare pixel-by-pixel
    await expect(page).toHaveScreenshot('dashboard-baseline.png', {
      fullPage: false,
      maxDiffPixelRatio: 0.1, // allow 10% pixel difference
    });
    console.log('Dashboard screenshot compared to baseline');
  });

  /**
   * TC-CM-12
   * expect.configure — create a pre-configured expect instance.
   */
  test('@regression @matchers expect.configure — soft + timeout preset', async ({ page }) => {
    const quickExpect = expect.configure({ timeout: 3000 });
    const softQuick = expect.configure({ soft: true, timeout: 3000 });

    await quickExpect(page.locator('.oxd-brand-logo')).toBeVisible();
    softQuick(page.locator('.oxd-main-menu')).toBeVisible();
    softQuick(page.locator('.nonexistent')).toBeHidden();
    console.log('Pre-configured expect instances used');
  });

  /**
   * TC-CM-13
   * Chained assertion pattern with helper function.
   */
  test('@regression @matchers Reusable assertion helper functions', async ({ page }) => {
    /**
     * Reusable: verify a table has data and correct headers
     * @param {import('@playwright/test').Page} page
     * @param {string[]} expectedHeaders
     */
    async function assertTableHasData(page, expectedHeaders) {
      const rows = page.locator('.oxd-table-body .oxd-table-row');
      await expect(rows.first()).toBeVisible();
      const count = await rows.count();
      expect(count).toBeGreaterThan(0);
      console.log(`Table has ${count} data row(s)`);

      if (expectedHeaders.length) {
        const headerText = await page.locator('.oxd-table-header').textContent();
        for (const h of expectedHeaders) {
          expect(headerText).toContain(h);
        }
      }
    }

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');
    await assertTableHasData(page, ['Username', 'User Role']);
    console.log('Reusable assertion helper passed');
  });
});
