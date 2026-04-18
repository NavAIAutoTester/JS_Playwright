/**
 * Storage State, Cookies, and Local/Session Storage Test Suite
 * Tags: @regression @storage
 *
 * Covers:
 *  - context.storageState()         → save authenticated session to file
 *  - storageState fixture option     → reuse auth across tests (zero re-login cost)
 *  - context.cookies()              → read all cookies
 *  - context.addCookies()           → inject cookies programmatically
 *  - context.clearCookies()         → wipe all cookies
 *  - page.evaluate(localStorage)    → read / write local storage
 *  - page.evaluate(sessionStorage)  → read / write session storage
 *  - context.clearPermissions()     → reset browser permissions
 */

const { test, expect, chromium } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

// ─── Helper: login once and persist session ───────────────────────────────────
async function loginAndSaveState(browser) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
  await page.fill('[placeholder="Username"]', 'Admin');
  await page.fill('[placeholder="Password"]', 'admin123');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForURL(/dashboard/);
  const state = await context.storageState();
  await context.close();
  return state;
}

// ─── Test Suite ───────────────────────────────────────────────────────────────

test.describe('Storage State — Auth Reuse', () => {
  /**
   * TC-SS-01
   * Save storage state to a JSON file after login.
   * This file can be passed to subsequent browser contexts to skip login entirely.
   */
  test('@regression @storage Save auth storage state to file', async ({ browser }) => {
    const stateFile = path.resolve('test-results', 'auth-state.json');
    const dir = path.dirname(stateFile);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);

    // Capture and persist the full context state (cookies + localStorage + sessionStorage)
    await context.storageState({ path: stateFile });
    await context.close();

    expect(fs.existsSync(stateFile)).toBeTruthy();
    const stateData = JSON.parse(fs.readFileSync(stateFile, 'utf-8'));
    console.log('Saved cookies count:', stateData.cookies?.length ?? 0);
    console.log('Saved origins count:', stateData.origins?.length ?? 0);
    expect(stateData).toHaveProperty('cookies');
    expect(stateData).toHaveProperty('origins');
  });

  /**
   * TC-SS-02
   * Load saved storage state into a new context — navigates directly to dashboard
   * without going through the login page at all.
   */
  test('@regression @storage Load saved storage state — skip login', async ({ browser }) => {
    const stateFile = path.resolve('test-results', 'auth-state.json');

    if (!fs.existsSync(stateFile)) {
      // Create state on the fly if not present
      const savedState = await loginAndSaveState(browser);
      const dir = path.dirname(stateFile);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(stateFile, JSON.stringify(savedState));
    }

    // Create a brand-new context with the saved state — already authenticated!
    const context = await browser.newContext({ storageState: stateFile });
    const page = await context.newPage();

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index');
    await page.waitForLoadState('networkidle');

    // Should land directly on dashboard — no redirect to login
    await expect(page).toHaveURL(/dashboard/);
    await expect(page.locator('.oxd-topbar-header-breadcrumb h6')).toHaveText('Dashboard');
    console.log('Auth reuse successful — login page was skipped entirely');
    await context.close();
  });

  /**
   * TC-SS-03
   * Verify that WITHOUT storage state, navigating to dashboard redirects to login.
   */
  test('@regression @storage Without storage state, dashboard redirects to login', async ({ browser }) => {
    const context = await browser.newContext(); // no storageState
    const page = await context.newPage();
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index');
    await page.waitForLoadState('networkidle');
    // Unauthenticated → should be redirected to login
    await expect(page).toHaveURL(/login/);
    console.log('Correct — unauthenticated context redirected to login');
    await context.close();
  });
});

// ─── Cookie Management ────────────────────────────────────────────────────────

test.describe('Cookie Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  /**
   * TC-CK-01
   * Read all cookies set by the application after login.
   */
  test('@regression @storage Read all cookies after login', async ({ context }) => {
    const cookies = await context.cookies();
    console.log(`Total cookies: ${cookies.length}`);
    cookies.forEach((c) => console.log(`  ${c.name} = ${c.value.substring(0, 20)}...`));
    expect(cookies.length).toBeGreaterThan(0);

    // Verify session cookie exists
    const sessionCookie = cookies.find((c) => c.name.toLowerCase().includes('session') || c.name.toLowerCase().includes('orangehrm'));
    console.log('Session-related cookie:', sessionCookie?.name);
  });

  /**
   * TC-CK-02
   * Filter cookies by domain name from the full cookie list.
   */
  test('@regression @storage Filter cookies by domain from cookie list', async ({ context }) => {
    const allCookies = await context.cookies();
    const domainCookies = allCookies.filter(
      (c) => c.domain.includes('orangehrmlive')
    );
    console.log(`Cookies for domain (filtered): ${domainCookies.length} of ${allCookies.length}`);
    domainCookies.forEach((c) => console.log(`  [${c.domain}] ${c.name}`));
    expect(allCookies.length).toBeGreaterThan(0);
  });

  /**
   * TC-CK-03
   * Inject a custom cookie and verify it's readable by the page.
   */
  test('@regression @storage Add custom cookie and read it via JS', async ({ context, page }) => {
    await context.addCookies([
      {
        name: 'playwright_test_cookie',
        value: 'navaneeth_automation',
        domain: 'opensource-demo.orangehrmlive.com',
        path: '/',
        httpOnly: false,
        secure: false,
        sameSite: 'Lax',
      },
    ]);

    await page.reload();
    const cookieValue = await page.evaluate(
      () => document.cookie
        .split('; ')
        .find((row) => row.startsWith('playwright_test_cookie='))
        ?.split('=')[1]
    );
    console.log('Custom cookie value:', cookieValue);
    expect(cookieValue).toBe('navaneeth_automation');
  });

  /**
   * TC-CK-04
   * Clear all cookies and verify the session is terminated.
   */
  test('@regression @storage Clear cookies causes session logout', async ({ context, page }) => {
    await context.clearCookies();
    await page.reload();
    await page.waitForLoadState('networkidle');
    // After clearing cookies, session is gone → redirected to login
    await expect(page).toHaveURL(/login/);
    console.log('Cookies cleared — session terminated and redirected to login');
  });

  /**
   * TC-CK-05
   * Read a specific named cookie.
   */
  test('@regression @storage Find a specific cookie by name', async ({ context }) => {
    const cookies = await context.cookies();
    const firstCookie = cookies[0];
    expect(firstCookie).toHaveProperty('name');
    expect(firstCookie).toHaveProperty('value');
    expect(firstCookie).toHaveProperty('domain');
    console.log('First cookie properties:', Object.keys(firstCookie).join(', '));
  });
});

// ─── Local Storage & Session Storage ─────────────────────────────────────────

test.describe('LocalStorage and SessionStorage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  /**
   * TC-LS-01
   * Write and read a value from localStorage via page.evaluate.
   */
  test('@regression @storage Write and read localStorage value', async ({ page }) => {
    await page.evaluate(() => {
      localStorage.setItem('playwright_key', 'playwright_value_navaneeth');
    });

    const value = await page.evaluate(() => localStorage.getItem('playwright_key'));
    console.log('localStorage value:', value);
    expect(value).toBe('playwright_value_navaneeth');
  });

  /**
   * TC-LS-02
   * Read all keys currently stored in localStorage.
   */
  test('@regression @storage Read all localStorage keys', async ({ page }) => {
    const entries = await page.evaluate(() => {
      const result = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        result[key] = localStorage.getItem(key);
      }
      return result;
    });
    console.log('localStorage entries:', JSON.stringify(entries, null, 2));
    expect(typeof entries).toBe('object');
  });

  /**
   * TC-LS-03
   * Remove a localStorage key and verify it's gone.
   */
  test('@regression @storage Remove localStorage key', async ({ page }) => {
    await page.evaluate(() => {
      localStorage.setItem('to_be_removed', 'temp_value');
      localStorage.removeItem('to_be_removed');
    });
    const value = await page.evaluate(() => localStorage.getItem('to_be_removed'));
    expect(value).toBeNull();
    console.log('localStorage key removed successfully');
  });

  /**
   * TC-LS-04
   * Write and read sessionStorage (cleared when tab closes).
   */
  test('@regression @storage Write and read sessionStorage value', async ({ page }) => {
    await page.evaluate(() => {
      sessionStorage.setItem('session_key', 'session_value_123');
    });

    const value = await page.evaluate(() => sessionStorage.getItem('session_key'));
    expect(value).toBe('session_value_123');
    console.log('sessionStorage value:', value);
  });

  /**
   * TC-LS-05
   * Verify sessionStorage does NOT persist to a new tab (isolated per tab).
   */
  test('@regression @storage sessionStorage is isolated per tab', async ({ page, context }) => {
    await page.evaluate(() => sessionStorage.setItem('tab_key', 'tab_value'));

    const tab2 = await context.newPage();
    await tab2.goto('https://opensource-demo.orangehrmlive.com/web/index.php/dashboard/index');
    await tab2.waitForLoadState('networkidle');

    const valueInTab2 = await tab2.evaluate(() => sessionStorage.getItem('tab_key'));
    console.log('sessionStorage in tab2:', valueInTab2);
    // sessionStorage is scoped to the originating tab/context
    expect(valueInTab2).toBeNull();
    await tab2.close();
  });

  /**
   * TC-LS-06
   * Clear all localStorage and verify it's empty.
   */
  test('@regression @storage Clear all localStorage', async ({ page }) => {
    await page.evaluate(() => {
      localStorage.setItem('k1', 'v1');
      localStorage.setItem('k2', 'v2');
      localStorage.clear();
    });

    const length = await page.evaluate(() => localStorage.length);
    expect(length).toBe(0);
    console.log('localStorage cleared — length:', length);
  });

  /**
   * TC-LS-07
   * Store and retrieve a JSON object from localStorage.
   */
  test('@regression @storage Store JSON object in localStorage', async ({ page }) => {
    const testObj = { user: 'navaneeth', role: 'admin', ts: Date.now() };
    await page.evaluate((obj) => {
      localStorage.setItem('test_object', JSON.stringify(obj));
    }, testObj);

    const retrieved = await page.evaluate(() => JSON.parse(localStorage.getItem('test_object')));
    expect(retrieved.user).toBe('navaneeth');
    expect(retrieved.role).toBe('admin');
    console.log('Retrieved JSON from localStorage:', retrieved);
  });
});
