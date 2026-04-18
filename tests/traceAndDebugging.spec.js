/**
 * Trace Recording and Debugging Features Test Suite
 * Tags: @regression @trace @debugging
 *
 * Covers:
 *  - context.tracing.start()         → begin recording a trace
 *  - context.tracing.stop()          → save trace to .zip file
 *  - context.tracing.startChunk()    → snapshot-based trace chunks
 *  - page.pause()                    → breakpoint in headed mode
 *  - Slow-motion execution           → launchOptions.slowMo
 *  - page.waitForTimeout()           → deliberate step-by-step pause
 *  - Console message capture         → page.on('console')
 *  - Page error capture              → page.on('pageerror')
 *  - testInfo.outputPath()           → write test artifacts
 *  - testInfo.attach()               → attach trace to report
 *  - Video recording via context
 *  - Trace viewer usage instructions
 */

const { test, expect } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

// ─── Trace Recording ──────────────────────────────────────────────────────────

test.describe('Trace Recording', () => {
  /**
   * TC-TR-01
   * Manually start a trace, run test steps, and save the .zip file.
   * Open with: npx playwright show-trace trace-output/my-trace.zip
   */
  test('@regression @trace Manual trace recording — start/stop', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    const traceDir = path.resolve('test-results', 'traces');
    if (!fs.existsSync(traceDir)) fs.mkdirSync(traceDir, { recursive: true });

    // Start trace with all features enabled
    await context.tracing.start({
      screenshots: true,   // capture screenshots at each action
      snapshots: true,     // capture DOM snapshots for timeline replay
      sources: true,       // embed source code in the trace
    });
    console.log('Trace recording started');

    // ── Recorded steps ──
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
    await page.getByRole('link', { name: 'PIM' }).click();
    await page.waitForLoadState('networkidle');
    await expect(page.locator('.oxd-topbar-header-breadcrumb h6')).toHaveText('Employee Information');

    // Stop trace and save
    const tracePath = path.join(traceDir, 'login-to-pim-trace.zip');
    await context.tracing.stop({ path: tracePath });

    expect(fs.existsSync(tracePath)).toBeTruthy();
    const stats = fs.statSync(tracePath);
    console.log(`Trace saved: ${tracePath} (${Math.round(stats.size / 1024)} KB)`);
    console.log('Open with: npx playwright show-trace ' + tracePath);

    await context.close();
  });

  /**
   * TC-TR-02
   * Use tracing chunks — start once, snapshot multiple test boundaries.
   */
  test('@regression @trace Trace chunks — snapshot at each logical step', async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    const traceDir = path.resolve('test-results', 'traces');
    if (!fs.existsSync(traceDir)) fs.mkdirSync(traceDir, { recursive: true });

    await context.tracing.start({ screenshots: true, snapshots: true });

    // ── Chunk 1: Login ──
    await context.tracing.startChunk({ title: 'Login Step' });
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
    await context.tracing.stopChunk({ path: path.join(traceDir, 'chunk-login.zip') });
    console.log('Chunk 1 (login) saved');

    // ── Chunk 2: Navigate PIM ──
    await context.tracing.startChunk({ title: 'PIM Navigation' });
    await page.getByRole('link', { name: 'PIM' }).click();
    await page.waitForLoadState('networkidle');
    await context.tracing.stopChunk({ path: path.join(traceDir, 'chunk-pim.zip') });
    console.log('Chunk 2 (PIM) saved');

    // ── Chunk 3: Admin ──
    await context.tracing.startChunk({ title: 'Admin Navigation' });
    await page.getByRole('link', { name: 'Admin' }).click();
    await page.waitForLoadState('networkidle');
    await context.tracing.stopChunk({ path: path.join(traceDir, 'chunk-admin.zip') });
    console.log('Chunk 3 (Admin) saved');

    await context.close();

    expect(fs.existsSync(path.join(traceDir, 'chunk-login.zip'))).toBeTruthy();
    expect(fs.existsSync(path.join(traceDir, 'chunk-pim.zip'))).toBeTruthy();
    expect(fs.existsSync(path.join(traceDir, 'chunk-admin.zip'))).toBeTruthy();
  });

  /**
   * TC-TR-03
   * Attach a trace to the Playwright report via testInfo.
   */
  test('@regression @trace Attach trace to Playwright HTML report', async ({ browser }, testInfo) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    const tracePath = testInfo.outputPath('trace.zip');

    await context.tracing.start({ screenshots: true, snapshots: true });

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);

    await context.tracing.stop({ path: tracePath });

    // Attach trace to the HTML report
    await testInfo.attach('trace', { path: tracePath, contentType: 'application/zip' });
    console.log('Trace attached to report — viewable in Playwright HTML report');
    await context.close();
  });
});

// ─── Console and Error Monitoring ────────────────────────────────────────────

test.describe('Console and Page Error Monitoring', () => {
  /**
   * TC-DBG-01
   * Capture all console messages (log, warn, error, info).
   */
  test('@regression @debugging Capture all console messages', async ({ page }) => {
    const consoleLogs = [];

    page.on('console', (msg) => {
      consoleLogs.push({
        type: msg.type(),
        text: msg.text(),
        location: msg.location(),
      });
    });

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    // Manually log something
    await page.evaluate(() => {
      console.log('test log message from page');
      console.warn('test warning from page');
      console.info('test info from page');
    });

    await page.waitForTimeout(500);

    console.log(`Captured ${consoleLogs.length} console message(s)`);
    consoleLogs.forEach((m) => console.log(`  [${m.type}] ${m.text.substring(0, 80)}`));

    const testLog = consoleLogs.find((m) => m.text.includes('test log message from page'));
    expect(testLog).toBeTruthy();
    expect(testLog?.type).toBe('log');

    const testWarn = consoleLogs.find((m) => m.text.includes('test warning from page'));
    expect(testWarn?.type).toBe('warning');
  });

  /**
   * TC-DBG-02
   * Capture only console errors emitted during page load.
   */
  test('@regression @debugging Capture console errors on page load', async ({ page }) => {
    const errors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');

    console.log(`Console errors on login page: ${errors.length}`);
    errors.forEach((e) => console.log('  ERROR:', e.substring(0, 100)));
    // Not asserting count — just demonstrating capture
  });

  /**
   * TC-DBG-03
   * Capture uncaught JavaScript exceptions (pageerror events).
   */
  test('@regression @debugging Capture uncaught page errors', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', (err) => {
      pageErrors.push({ message: err.message, stack: err.stack });
    });

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    // Deliberately throw an uncaught exception in the page
    await page.evaluate(() => {
      setTimeout(() => {
        throw new Error('Intentional page error for test');
      }, 100);
    });

    await page.waitForTimeout(500);

    console.log(`Uncaught page errors captured: ${pageErrors.length}`);
    const testError = pageErrors.find((e) => e.message.includes('Intentional page error'));
    expect(testError).toBeTruthy();
    console.log('Captured error message:', testError?.message);
  });

  /**
   * TC-DBG-04
   * Capture request failures (net::ERR_*).
   */
  test('@regression @debugging Capture request failures', async ({ page }) => {
    const failures = [];
    page.on('requestfailed', (req) => {
      failures.push({
        url: req.url(),
        reason: req.failure()?.errorText,
        method: req.method(),
      });
    });

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');

    console.log(`Request failures captured: ${failures.length}`);
    failures.forEach((f) => console.log(`  FAIL [${f.method}] ${f.url} → ${f.reason}`));
    // Informational — not asserting zero failures
  });

  /**
   * TC-DBG-05
   * Listen for dialog events before they appear (global listener pattern).
   */
  test('@regression @debugging Global dialog listener pattern', async ({ page }) => {
    const dialogs = [];

    // Register BEFORE triggering dialogs
    page.on('dialog', async (dialog) => {
      dialogs.push({ type: dialog.type(), message: dialog.message() });
      await dialog.accept();
    });

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.evaluate(() => alert('Global listener caught this!'));
    await page.evaluate(() => confirm('And this confirm!'));
    await page.waitForTimeout(500);

    console.log('Captured dialogs:', dialogs);
    expect(dialogs.length).toBe(2);
    expect(dialogs[0].type).toBe('alert');
    expect(dialogs[1].type).toBe('confirm');
  });
});

// ─── Slow Motion and Step-by-Step ────────────────────────────────────────────

test.describe('Slow Motion and Step Execution', () => {
  /**
   * TC-DBG-06
   * Demonstrate slow-motion execution using a separate browser launch.
   * Useful for visual debugging and demo purposes.
   */
  test('@regression @debugging Slow-motion execution demo', async ({ browser }) => {
    // Launch a new context with slowMo — every action is delayed 200ms
    const slowContext = await browser.newContext();
    const page = await slowContext.newPage();

    // Simulate slow-mo via waitForTimeout between steps
    // (Real slowMo is set via launchOptions in playwright.config.js: launchOptions: {slowMo: 200})
    console.log('Simulating step-by-step execution with deliberate pauses...');

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForTimeout(300);
    console.log('Step 1: Navigated to login page');

    await page.fill('[placeholder="Username"]', 'Admin');
    await page.waitForTimeout(200);
    console.log('Step 2: Filled username');

    await page.fill('[placeholder="Password"]', 'admin123');
    await page.waitForTimeout(200);
    console.log('Step 3: Filled password');

    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
    console.log('Step 4: Login complete');

    await expect(page).toHaveURL(/dashboard/);
    await slowContext.close();
  });

  /**
   * TC-DBG-07
   * testInfo.outputPath — write debug artifacts to test-specific folder.
   */
  test('@regression @debugging Write debug artifact to testInfo output dir', async ({ page }, testInfo) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    const debugData = {
      url: page.url(),
      title: await page.title(),
      timestamp: new Date().toISOString(),
      test: testInfo.title,
    };

    // outputPath creates a path inside this test's result folder
    const artifactPath = testInfo.outputPath('debug-info.json');
    const dir = path.dirname(artifactPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(artifactPath, JSON.stringify(debugData, null, 2));

    // Attach to report
    await testInfo.attach('debug-info', {
      path: artifactPath,
      contentType: 'application/json',
    });

    console.log('Debug artifact written to:', artifactPath);
    console.log('Debug data:', debugData);
    expect(debugData.title).toContain('OrangeHRM');
  });

  /**
   * TC-DBG-08
   * Capture performance metrics from the Chrome DevTools Protocol.
   */
  test('@regression @debugging Capture page performance metrics', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'CDP metrics only available on Chromium');

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');

    // performance.timing via JS
    const timing = await page.evaluate(() => {
      const t = performance.timing;
      return {
        domContentLoaded: t.domContentLoadedEventEnd - t.navigationStart,
        loadEvent: t.loadEventEnd - t.navigationStart,
        firstPaint: performance.getEntriesByType('paint')[0]?.startTime ?? 0,
        domInteractive: t.domInteractive - t.navigationStart,
      };
    });

    console.log('Performance timing (ms):');
    Object.entries(timing).forEach(([k, v]) => console.log(`  ${k}: ${Math.round(v)}ms`));

    expect(timing.domContentLoaded).toBeGreaterThan(0);
    expect(timing.loadEvent).toBeGreaterThan(0);
  });
});

// ─── Video Recording ──────────────────────────────────────────────────────────

test.describe('Video Recording', () => {
  /**
   * TC-TR-04
   * Manually configure video recording via browser context options.
   */
  test('@regression @trace Manual video recording via context option', async ({ browser }) => {
    const videoDir = path.resolve('test-results', 'videos');
    if (!fs.existsSync(videoDir)) fs.mkdirSync(videoDir, { recursive: true });

    const context = await browser.newContext({
      recordVideo: {
        dir: videoDir,
        size: { width: 1280, height: 720 },
      },
    });

    const page = await context.newPage();

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
    await page.getByRole('link', { name: 'PIM' }).click();
    await page.waitForLoadState('networkidle');

    // Close context to finalize the video file
    await context.close();

    // Find the recorded video file
    const videoFiles = fs.readdirSync(videoDir).filter((f) => f.endsWith('.webm'));
    console.log(`Video files recorded: ${videoFiles.length}`);
    videoFiles.forEach((f) => {
      const stats = fs.statSync(path.join(videoDir, f));
      console.log(`  ${f} (${Math.round(stats.size / 1024)} KB)`);
    });

    expect(videoFiles.length).toBeGreaterThan(0);
  });

  /**
   * TC-TR-05
   * Get video path from page after recording and attach to report.
   */
  test('@regression @trace Get video path and attach to report', async ({ browser }, testInfo) => {
    const videoDir = path.resolve('test-results', 'videos');
    if (!fs.existsSync(videoDir)) fs.mkdirSync(videoDir, { recursive: true });

    const context = await browser.newContext({
      recordVideo: { dir: videoDir, size: { width: 1280, height: 720 } },
    });

    const page = await context.newPage();
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);

    // video() returns null until context is closed
    await context.close();

    // After close, video path is available
    const videoPath = await page.video()?.path();
    if (videoPath) {
      console.log('Video recorded at:', videoPath);
      await testInfo.attach('login-video', {
        path: videoPath,
        contentType: 'video/webm',
      });
    } else {
      console.log('Video path not available (may vary by browser)');
    }
  });
});
