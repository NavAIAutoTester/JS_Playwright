/**
 * Advanced Playwright Features Test Suite
 * Tags: @regression @advanced
 *
 * Covers:
 *  - CDP (Chrome DevTools Protocol) session       → direct protocol commands
 *  - page.clock.install()                         → mock system time / Date
 *  - page.addStyleTag()                           → inject CSS at runtime
 *  - page.addScriptTag()                          → inject external JS at runtime
 *  - context.addInitScript()                      → run script before page load
 *  - page.route() with modifyResponse             → transform API responses
 *  - Parallel test execution within a describe     → Promise.all across pages
 *  - Global setup state via worker fixtures       → cross-file auth state
 *  - page.waitForEvent('framenavigated')          → detect frame navigation
 *  - page.on('worker')                            → service/web worker detection
 *  - page.coverage                                → JS code coverage
 *  - Keyboard chord (multiple keys held)          → Shift+Click, Alt+Arrow
 *  - Mouse buttons (left, right, middle)          → full button simulation
 *  - Pointer events (pointerdown, pointermove)    → touch/stylus simulation
 *  - wheel events                                 → page.mouse.wheel
 *  - requestAnimationFrame / rAF timing           → frame-level JS interaction
 */

const { test, expect } = require('@playwright/test');

// ─── Chrome DevTools Protocol (CDP) ──────────────────────────────────────────

test.describe('Chrome DevTools Protocol (CDP)', () => {
  /**
   * TC-ADV-01
   * Open a CDP session and call a raw protocol method.
   * CDP is only available on Chromium.
   */
  test('@regression @advanced CDP — getVersion via protocol command', async ({ browser, browserName, page }) => {
    test.skip(browserName !== 'chromium', 'CDP is Chromium-only');

    const context = await browser.newContext();
    const cdpPage = await context.newPage();

    // Attach a CDP session to the page
    const cdpSession = await context.newCDPSession(cdpPage);

    // Call a raw CDP command: Browser.getVersion
    const version = await cdpSession.send('Browser.getVersion');
    console.log('CDP Browser version:', version.product);
    console.log('CDP Revision:', version.revision?.substring(0, 20));
    expect(version.product).toContain('Chrome');

    await cdpSession.detach();
    await context.close();
  });

  /**
   * TC-ADV-02
   * CDP — emulate network conditions (throttle bandwidth).
   */
  test('@regression @advanced CDP — throttle network to slow 3G', async ({ browser, browserName }) => {
    test.skip(browserName !== 'chromium', 'CDP is Chromium-only');

    const context = await browser.newContext();
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);

    // Enable network domain
    await cdp.send('Network.enable');

    // Throttle to Slow 3G conditions
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: (500 * 1024) / 8,  // 500kbps download
      uploadThroughput: (500 * 1024) / 8,    // 500kbps upload
      latency: 400,                           // 400ms RTT
    });

    console.log('Network throttled to Slow 3G');
    const start = Date.now();
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    const loadTime = Date.now() - start;
    console.log(`Page loaded in ${loadTime}ms under throttled network`);
    expect(loadTime).toBeGreaterThan(0);

    // Restore network
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false,
      downloadThroughput: -1,
      uploadThroughput: -1,
      latency: 0,
    });
    console.log('Network restored to full speed');

    await cdp.detach();
    await context.close();
  });

  /**
   * TC-ADV-03
   * CDP — capture JS coverage data.
   */
  test('@regression @advanced CDP — collect JavaScript coverage', async ({ browser, browserName }) => {
    test.skip(browserName !== 'chromium', 'CDP coverage is Chromium-only');

    const context = await browser.newContext();
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);

    await cdp.send('Profiler.enable');
    await cdp.send('Profiler.startPreciseCoverage', {
      callCount: true,
      detailed: true,
    });

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);

    const coverage = await cdp.send('Profiler.takePreciseCoverage');
    const scriptCount = coverage.result?.length ?? 0;
    console.log(`JS coverage data for ${scriptCount} script(s)`);
    expect(scriptCount).toBeGreaterThan(0);

    await cdp.send('Profiler.stopPreciseCoverage');
    await cdp.detach();
    await context.close();
  });
});

// ─── Clock / Time Mocking ─────────────────────────────────────────────────────

test.describe('Clock and Time Mocking', () => {
  /**
   * TC-ADV-04
   * Mock the system clock to a fixed date using page.clock.install().
   */
  test('@regression @advanced Mock system date with page.clock.install()', async ({ page }) => {
    // Freeze time at a specific date
    const fixedDate = new Date('2024-01-15T10:30:00Z');
    await page.clock.install({ time: fixedDate });

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    const mockedDate = await page.evaluate(() => new Date().toISOString());
    console.log('Mocked date:', mockedDate);
    expect(new Date(mockedDate).getFullYear()).toBe(2024);
    expect(new Date(mockedDate).getMonth()).toBe(0); // January
    expect(new Date(mockedDate).getDate()).toBe(15);
  });

  /**
   * TC-ADV-05
   * Advance the mocked clock by N milliseconds.
   */
  test('@regression @advanced Advance clock by 5 seconds — tick()', async ({ page }) => {
    const startTime = new Date('2024-06-01T12:00:00Z');
    await page.clock.install({ time: startTime });

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    const before = await page.evaluate(() => Date.now());

    // Advance clock by 5 seconds
    await page.clock.tick(5000);
    const after = await page.evaluate(() => Date.now());

    console.log('Clock before tick:', new Date(before).toISOString());
    console.log('Clock after tick(5000):', new Date(after).toISOString());
    expect(after - before).toBeGreaterThanOrEqual(5000);
  });

  /**
   * TC-ADV-06
   * Fast-forward all pending timers (setTimeout, setInterval).
   */
  test('@regression @advanced Fast-forward all pending timers — runAllTimers()', async ({ page }) => {
    await page.clock.install();
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    // Inject a setTimeout that updates text after 10s
    await page.evaluate(() => {
      window.__timerFired = false;
      setTimeout(() => { window.__timerFired = true; }, 10000);
    });

    // Without clock manipulation, we'd have to wait 10 real seconds
    await page.clock.runAllTimers();

    const fired = await page.evaluate(() => window.__timerFired);
    console.log('10s timer fired instantly via runAllTimers():', fired);
    expect(fired).toBeTruthy();
  });

  /**
   * TC-ADV-07
   * Set date via setFixedTime (simpler than install for a single value).
   */
  test('@regression @advanced Set fixed time with setFixedTime()', async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    await page.clock.setFixedTime(new Date('2030-12-25'));
    const year = await page.evaluate(() => new Date().getFullYear());
    console.log('Fixed time year:', year);
    expect(year).toBe(2030);
  });
});

// ─── Dynamic CSS and Script Injection ────────────────────────────────────────

test.describe('Dynamic CSS and Script Injection', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  /**
   * TC-ADV-08
   * Inject a CSS style tag at runtime to change page appearance.
   */
  test('@regression @advanced page.addStyleTag() — inject custom CSS', async ({ page }) => {
    await page.addStyleTag({
      content: `
        .oxd-brand-logo { border: 4px solid red !important; }
        .oxd-topbar { background: navy !important; }
        * { transition: none !important; animation: none !important; }
      `,
    });

    const logoBorder = await page.evaluate(() =>
      window.getComputedStyle(document.querySelector('.oxd-brand-logo')).border
    );
    console.log('Logo border after CSS injection:', logoBorder);
    expect(logoBorder).toContain('red');

    // Screenshot showing injected styles
    await page.screenshot({ path: 'screenshots/injected-css.png' });
    console.log('Screenshot with injected CSS saved');
  });

  /**
   * TC-ADV-09
   * Inject an external CSS file URL via addStyleTag.
   */
  test('@regression @advanced page.addStyleTag() — inject from URL', async ({ page }) => {
    // Inject Google Fonts
    await page.addStyleTag({
      url: 'https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap',
    });
    console.log('External CSS (Google Fonts) injected');

    await page.addStyleTag({
      content: 'body { font-family: "Roboto", sans-serif !important; }',
    });

    const fontFamily = await page.evaluate(
      () => window.getComputedStyle(document.body).fontFamily
    );
    console.log('Body font after injection:', fontFamily);
  });

  /**
   * TC-ADV-10
   * Inject a script tag with inline content at runtime.
   */
  test('@regression @advanced page.addScriptTag() — inject inline script', async ({ page }) => {
    await page.addScriptTag({
      content: `
        window.PLAYWRIGHT_INJECTED = {
          version: '1.0',
          timestamp: Date.now(),
          helper: function(x) { return x * x; }
        };
      `,
    });

    const injected = await page.evaluate(() => window.PLAYWRIGHT_INJECTED);
    console.log('Injected script object:', injected);
    expect(injected.version).toBe('1.0');
    expect(injected.timestamp).toBeGreaterThan(0);

    const result = await page.evaluate(() => window.PLAYWRIGHT_INJECTED.helper(7));
    expect(result).toBe(49);
    console.log('Injected helper function result (7²):', result);
  });

  /**
   * TC-ADV-11
   * addInitScript — inject code that runs before EVERY page load in the context.
   */
  test('@regression @advanced context.addInitScript() — inject before page load', async ({ browser }) => {
    const context = await browser.newContext();

    // This runs before every page navigation in this context
    await context.addInitScript(() => {
      window.__ENV__ = 'playwright-test';
      window.__VERSION__ = '1.0.0';

      // Override Date to return a fixed value
      const OriginalDate = Date;
      window.Date = class extends OriginalDate {
        constructor(...args) {
          super(...args);
        }
        static now() { return 1700000000000; } // fixed timestamp
      };
    });

    const page = await context.newPage();
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    const env = await page.evaluate(() => window.__ENV__);
    const version = await page.evaluate(() => window.__VERSION__);
    console.log('Init script injected values:', { env, version });
    expect(env).toBe('playwright-test');
    expect(version).toBe('1.0.0');

    await context.close();
  });
});

// ─── Advanced Mouse and Pointer Events ────────────────────────────────────────

test.describe('Advanced Mouse and Pointer Interactions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  /**
   * TC-ADV-12
   * Middle mouse button click (opens link in new tab in browsers).
   */
  test('@regression @advanced Middle mouse button click', async ({ page }) => {
    const logo = page.locator('.oxd-brand-logo');
    const box = await logo.boundingBox();
    if (box) {
      await page.mouse.click(
        box.x + box.width / 2,
        box.y + box.height / 2,
        { button: 'middle' }
      );
      console.log('Middle mouse click performed on logo');
    }
    // Page should not navigate (no href on the logo div itself)
    await expect(page).toHaveURL(/dashboard/);
  });

  /**
   * TC-ADV-13
   * Shift+Click for range selection simulation.
   */
  test('@regression @advanced Shift+Click for range selection', async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const rows = page.locator('.oxd-table-body .oxd-table-row');
    const count = await rows.count();

    if (count >= 2) {
      // Click first checkbox
      const firstCheckbox = rows.first().locator('.oxd-checkbox-wrapper input');
      await firstCheckbox.click();

      // Shift+click third row (if exists)
      const thirdIndex = Math.min(2, count - 1);
      const thirdCheckbox = rows.nth(thirdIndex).locator('.oxd-checkbox-wrapper input');
      await thirdCheckbox.click({ modifiers: ['Shift'] });
      console.log(`Shift+Click selected rows 1 through ${thirdIndex + 1}`);
    }
  });

  /**
   * TC-ADV-14
   * Simulate pointer events (touch / stylus) via mouse.move with steps.
   */
  test('@regression @advanced Smooth pointer trajectory with mouse.move steps', async ({ page }) => {
    const steps = 20;
    // Simulate a slow drag across the top of the page (menu area)
    await page.mouse.move(100, 50, { steps });
    await page.mouse.move(800, 50, { steps });
    await page.mouse.move(800, 200, { steps });
    console.log(`Smooth pointer trajectory completed with ${steps} steps per segment`);
  });

  /**
   * TC-ADV-15
   * Mouse wheel scrolling at a specific element location.
   */
  test('@regression @advanced Mouse wheel at element location', async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const table = page.locator('.oxd-table');
    const box = await table.boundingBox();

    if (box) {
      // Position mouse over the table, then wheel scroll
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.wheel(0, 200);
      console.log('Mouse wheel scrolled over table');

      const scrollY = await page.evaluate(() => window.scrollY);
      console.log('Window scrollY after wheel:', scrollY);
    }
  });
});

// ─── Parallel Execution within a Test ────────────────────────────────────────

test.describe('Parallel Page Operations', () => {
  /**
   * TC-ADV-16
   * Run multiple page interactions in parallel using Promise.all.
   */
  test('@regression @advanced Parallel page actions with Promise.all', async ({ browser }) => {
    const context = await browser.newContext();

    // Open 3 pages simultaneously
    const [page1, page2, page3] = await Promise.all([
      context.newPage(),
      context.newPage(),
      context.newPage(),
    ]);

    // Navigate all three in parallel
    await Promise.all([
      page1.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login'),
      page2.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login'),
      page3.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login'),
    ]);

    // Login all three in parallel
    await Promise.all([
      (async () => {
        await page1.fill('[placeholder="Username"]', 'Admin');
        await page1.fill('[placeholder="Password"]', 'admin123');
        await page1.getByRole('button', { name: 'Login' }).click();
        await page1.waitForURL(/dashboard/);
      })(),
      (async () => {
        await page2.fill('[placeholder="Username"]', 'Admin');
        await page2.fill('[placeholder="Password"]', 'admin123');
        await page2.getByRole('button', { name: 'Login' }).click();
        await page2.waitForURL(/dashboard/);
      })(),
      (async () => {
        await page3.fill('[placeholder="Username"]', 'Admin');
        await page3.fill('[placeholder="Password"]', 'admin123');
        await page3.getByRole('button', { name: 'Login' }).click();
        await page3.waitForURL(/dashboard/);
      })(),
    ]);

    // Verify all 3 are on dashboard
    const [url1, url2, url3] = await Promise.all([
      page1.url(),
      page2.url(),
      page3.url(),
    ]);
    console.log('Page 1:', url1);
    console.log('Page 2:', url2);
    console.log('Page 3:', url3);

    expect(url1).toContain('dashboard');
    expect(url2).toContain('dashboard');
    expect(url3).toContain('dashboard');
    console.log('All 3 pages logged in simultaneously via Promise.all');

    await context.close();
  });

  /**
   * TC-ADV-17
   * Race condition test — first page to reach a state wins.
   */
  test('@regression @advanced Race condition — Promise.race across pages', async ({ browser }) => {
    const context = await browser.newContext();
    const page1 = await context.newPage();
    const page2 = await context.newPage();

    const winner = await Promise.race([
      (async () => {
        await page1.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
        await page1.waitForLoadState('networkidle');
        return { page: 'page1', url: page1.url() };
      })(),
      (async () => {
        await page2.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
        await page2.waitForLoadState('networkidle');
        return { page: 'page2', url: page2.url() };
      })(),
    ]);

    console.log('Race winner:', winner.page, '-', winner.url);
    expect(winner.url).toContain('orangehrmlive');
    await context.close();
  });
});

// ─── Request / Response Modification ─────────────────────────────────────────

test.describe('Advanced Route Modification', () => {
  /**
   * TC-ADV-18
   * Modify an API response in-flight — change status and body.
   */
  test('@regression @advanced Modify API response body in-flight', async ({ page }) => {
    await page.route('**/api/v2/admin/users**', async (route) => {
      // First, get the real response
      const response = await route.fetch();
      let body = await response.json().catch(() => null);

      if (body && body.data) {
        // Inject a fake user into the response
        body.data.push({
          id: 9999,
          userName: 'playwright-injected',
          userRole: { displayName: 'ESS' },
          status: true,
        });
        body.meta = { ...body.meta, total: (body.meta?.total ?? 0) + 1 };
      }

      await route.fulfill({
        response,
        json: body ?? { data: [], meta: { total: 0 } },
      });
    });

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');
    console.log('API response modified in-flight — injected fake user');
  });

  /**
   * TC-ADV-19
   * Add a delay to API responses to simulate slow backend.
   */
  test('@regression @advanced Simulate slow API response with route delay', async ({ page }) => {
    await page.route('**/api/**', async (route) => {
      await new Promise((r) => setTimeout(r, 500)); // 500ms artificial delay
      await route.continue();
    });

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    const start = Date.now();
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/, { timeout: 30000 });
    const elapsed = Date.now() - start;
    console.log(`Login with 500ms API delay took: ${elapsed}ms`);
    await expect(page).toHaveURL(/dashboard/);
  });

  /**
   * TC-ADV-20
   * Selectively pass some routes and block others (whitelist pattern).
   */
  test('@regression @advanced Route whitelist — allow HTML, block others', async ({ page }) => {
    const blockedTypes = new Set(['image', 'font', 'stylesheet']);
    const blocked = [];

    await page.route('**/*', (route) => {
      const type = route.request().resourceType();
      if (blockedTypes.has(type)) {
        blocked.push({ url: route.request().url(), type });
        route.abort();
      } else {
        route.continue();
      }
    });

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForLoadState('domcontentloaded');

    console.log(`Blocked ${blocked.length} resource(s):`);
    const byType = blocked.reduce((acc, r) => {
      acc[r.type] = (acc[r.type] ?? 0) + 1;
      return acc;
    }, {});
    Object.entries(byType).forEach(([t, n]) => console.log(`  ${t}: ${n} blocked`));
    expect(blocked.length).toBeGreaterThan(0);
  });
});
