/**
 * Browser Emulation Test Suite
 * Tags: @regression @emulation
 *
 * Covers:
 *  - Device emulation (Pixel 5, iPhone 13, iPad)
 *  - Viewport resize at runtime
 *  - Color scheme emulation (dark / light / no-preference)
 *  - Geolocation spoofing
 *  - Browser permission granting/denying
 *  - Locale and timezone emulation
 *  - Reduced motion emulation
 *  - Forced colors (accessibility)
 *  - Network conditions (offline / slow 3G)
 *  - User-Agent spoofing
 *  - Touch simulation
 */

const { test, expect, devices } = require('@playwright/test');

// ─── Device Emulation ─────────────────────────────────────────────────────────

test.describe('Device Emulation', () => {
  /**
   * TC-EMU-01
   * Emulate a Pixel 5 (Android) mobile device.
   * Playwright ships with device descriptors in `devices`.
   */
  test('@regression @emulation Pixel 5 — mobile viewport and user-agent', async ({ browser }) => {
    const pixel5 = devices['Pixel 5'];
    const context = await browser.newContext({ ...pixel5 });
    const page = await context.newPage();

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');

    const viewportSize = page.viewportSize();
    console.log('Pixel 5 viewport:', viewportSize);
    expect(viewportSize.width).toBe(pixel5.viewport.width);
    expect(viewportSize.height).toBe(pixel5.viewport.height);

    const ua = await page.evaluate(() => navigator.userAgent);
    console.log('Pixel 5 user-agent (first 80 chars):', ua.substring(0, 80));
    expect(ua).toContain('Android');

    const isMobile = await page.evaluate(() => /Mobi|Android/i.test(navigator.userAgent));
    expect(isMobile).toBeTruthy();

    await context.close();
  });

  /**
   * TC-EMU-02
   * Emulate iPhone 13 (iOS Safari) with touch events.
   */
  test('@regression @emulation iPhone 13 — iOS user-agent and touch', async ({ browser }) => {
    const iphone = devices['iPhone 13'];
    const context = await browser.newContext({ ...iphone });
    const page = await context.newPage();

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');

    const ua = await page.evaluate(() => navigator.userAgent);
    console.log('iPhone UA:', ua.substring(0, 80));
    expect(ua).toMatch(/iPhone|Safari/i);

    const viewport = page.viewportSize();
    console.log('iPhone 13 viewport:', viewport);
    expect(viewport.width).toBe(iphone.viewport.width);

    // Simulate tap (touch event)
    await page.getByPlaceholder('Username').tap();
    await page.keyboard.type('Admin');
    await expect(page.getByPlaceholder('Username')).toHaveValue('Admin');

    await context.close();
  });

  /**
   * TC-EMU-03
   * Emulate iPad Pro landscape orientation.
   */
  test('@regression @emulation iPad Pro — landscape orientation', async ({ browser }) => {
    const ipad = devices['iPad Pro 11'];
    const context = await browser.newContext({
      ...ipad,
      viewport: { width: ipad.viewport.height, height: ipad.viewport.width }, // landscape swap
    });
    const page = await context.newPage();

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');

    const vp = page.viewportSize();
    console.log('iPad landscape viewport:', vp);
    expect(vp.width).toBeGreaterThan(vp.height); // landscape = wider than tall
    await context.close();
  });

  /**
   * TC-EMU-04
   * Resize viewport dynamically during a test.
   */
  test('@regression @emulation Dynamic viewport resize at runtime', async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    // Start at desktop
    await page.setViewportSize({ width: 1280, height: 720 });
    let vp = page.viewportSize();
    console.log('Desktop viewport:', vp);
    expect(vp.width).toBe(1280);

    // Shrink to mobile
    await page.setViewportSize({ width: 375, height: 812 });
    vp = page.viewportSize();
    console.log('Mobile viewport:', vp);
    expect(vp.width).toBe(375);

    const innerWidth = await page.evaluate(() => window.innerWidth);
    console.log('window.innerWidth after resize:', innerWidth);
    expect(innerWidth).toBe(375);
  });

  /**
   * TC-EMU-05
   * Custom user-agent spoofing (pretend to be a bot).
   */
  test('@regression @emulation Custom user-agent spoofing', async ({ browser }) => {
    const customUA = 'PlaywrightTestBot/1.0 navaneeth-automation';
    const context = await browser.newContext({ userAgent: customUA });
    const page = await context.newPage();

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    const ua = await page.evaluate(() => navigator.userAgent);
    expect(ua).toBe(customUA);
    console.log('Custom UA set:', ua);
    await context.close();
  });
});

// ─── Color Scheme and Media Emulation ────────────────────────────────────────

test.describe('Color Scheme and Media Emulation', () => {
  /**
   * TC-EMU-06
   * Emulate dark color scheme (prefers-color-scheme: dark).
   */
  test('@regression @emulation Dark mode color scheme emulation', async ({ browser }) => {
    const context = await browser.newContext({
      colorScheme: 'dark',
    });
    const page = await context.newPage();

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');

    const prefersDark = await page.evaluate(
      () => window.matchMedia('(prefers-color-scheme: dark)').matches
    );
    console.log('prefers-color-scheme: dark =', prefersDark);
    expect(prefersDark).toBeTruthy();

    // Screenshot in dark mode
    await page.screenshot({ path: 'screenshots/dark-mode.png' });
    console.log('Dark mode screenshot saved');
    await context.close();
  });

  /**
   * TC-EMU-07
   * Emulate light mode explicitly.
   */
  test('@regression @emulation Light mode emulation', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'light' });
    const page = await context.newPage();

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    const prefersLight = await page.evaluate(
      () => window.matchMedia('(prefers-color-scheme: light)').matches
    );
    expect(prefersLight).toBeTruthy();
    console.log('Light mode confirmed');
    await context.close();
  });

  /**
   * TC-EMU-08
   * Emulate reduced motion (for accessibility — animations should be disabled).
   */
  test('@regression @emulation Reduced motion media emulation', async ({ browser }) => {
    const context = await browser.newContext({
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    const prefersReduced = await page.evaluate(
      () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    console.log('prefers-reduced-motion:', prefersReduced);
    expect(prefersReduced).toBeTruthy();
    await context.close();
  });

  /**
   * TC-EMU-09
   * Emulate forced colors (Windows High Contrast mode).
   */
  test('@regression @emulation Forced colors emulation (High Contrast)', async ({ browser }) => {
    const context = await browser.newContext({
      forcedColors: 'active',
    });
    const page = await context.newPage();
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    const forced = await page.evaluate(
      () => window.matchMedia('(forced-colors: active)').matches
    );
    console.log('forced-colors: active =', forced);
    expect(forced).toBeTruthy();
    await context.close();
  });

  /**
   * TC-EMU-10
   * Override color scheme mid-test using page.emulateMedia().
   */
  test('@regression @emulation Override media mid-test with emulateMedia()', async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    // Force dark
    await page.emulateMedia({ colorScheme: 'dark' });
    let isDark = await page.evaluate(
      () => window.matchMedia('(prefers-color-scheme: dark)').matches
    );
    expect(isDark).toBeTruthy();
    console.log('Switched to dark mode mid-test');

    // Switch back to light
    await page.emulateMedia({ colorScheme: 'light' });
    isDark = await page.evaluate(
      () => window.matchMedia('(prefers-color-scheme: dark)').matches
    );
    expect(isDark).toBeFalsy();
    console.log('Switched back to light mode mid-test');
  });
});

// ─── Geolocation ──────────────────────────────────────────────────────────────

test.describe('Geolocation Emulation', () => {
  /**
   * TC-EMU-11
   * Spoof GPS coordinates to simulate user in New York.
   */
  test('@regression @emulation Spoof geolocation — New York, USA', async ({ browser }) => {
    const context = await browser.newContext({
      geolocation: { latitude: 40.7128, longitude: -74.006, accuracy: 10 },
      permissions: ['geolocation'],
    });
    const page = await context.newPage();
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    const coords = await page.evaluate(
      () =>
        new Promise((resolve) =>
          navigator.geolocation.getCurrentPosition(
            (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
            () => resolve(null)
          )
        )
    );
    console.log('Spoofed coords:', coords);
    if (coords) {
      expect(coords.lat).toBeCloseTo(40.7128, 2);
      expect(coords.lon).toBeCloseTo(-74.006, 2);
    }
    await context.close();
  });

  /**
   * TC-EMU-12
   * Update geolocation at runtime (simulating user movement).
   */
  test('@regression @emulation Update geolocation at runtime', async ({ browser }) => {
    const context = await browser.newContext({
      geolocation: { latitude: 51.5074, longitude: -0.1278 }, // London
      permissions: ['geolocation'],
    });
    const page = await context.newPage();
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    const londonCoords = await page.evaluate(
      () =>
        new Promise((resolve) =>
          navigator.geolocation.getCurrentPosition(
            (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
            () => resolve(null)
          )
        )
    );
    console.log('London coords:', londonCoords);

    // Move user to Paris
    await context.setGeolocation({ latitude: 48.8566, longitude: 2.3522 });
    const parisCoords = await page.evaluate(
      () =>
        new Promise((resolve) =>
          navigator.geolocation.getCurrentPosition(
            (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
            () => resolve(null)
          )
        )
    );
    console.log('Paris coords after update:', parisCoords);
    if (parisCoords) expect(parisCoords.lat).toBeCloseTo(48.8566, 2);
    await context.close();
  });
});

// ─── Permissions ──────────────────────────────────────────────────────────────

test.describe('Browser Permissions', () => {
  /**
   * TC-EMU-13
   * Grant clipboard-read and clipboard-write permissions.
   */
  test('@regression @emulation Grant clipboard permissions', async ({ browser }) => {
    const context = await browser.newContext({
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const page = await context.newPage();
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    // Write to clipboard and read back
    await page.evaluate(() => navigator.clipboard.writeText('playwright_clipboard_test'));
    const clipContent = await page.evaluate(() => navigator.clipboard.readText());
    console.log('Clipboard content:', clipContent);
    expect(clipContent).toBe('playwright_clipboard_test');
    await context.close();
  });

  /**
   * TC-EMU-14
   * Grant notifications permission.
   */
  test('@regression @emulation Grant notifications permission', async ({ browser }) => {
    const context = await browser.newContext({
      permissions: ['notifications'],
    });
    const page = await context.newPage();
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    const permissionState = await page.evaluate(
      () => Notification.permission
    );
    console.log('Notification permission state:', permissionState);
    // 'granted' when permission is pre-approved
    expect(['granted', 'default']).toContain(permissionState);
    await context.close();
  });

  /**
   * TC-EMU-15
   * Clear all permissions mid-test.
   */
  test('@regression @emulation Clear permissions mid-test', async ({ browser }) => {
    const context = await browser.newContext({ permissions: ['geolocation'] });
    const page = await context.newPage();
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    // Grant then clear
    await context.clearPermissions();
    console.log('Permissions cleared mid-test');

    const coords = await page.evaluate(
      () =>
        new Promise((resolve) =>
          navigator.geolocation.getCurrentPosition(
            () => resolve('granted'),
            () => resolve('denied')
          )
        )
    );
    console.log('Geolocation after clearPermissions:', coords);
    await context.close();
  });
});

// ─── Locale and Timezone ─────────────────────────────────────────────────────

test.describe('Locale and Timezone Emulation', () => {
  /**
   * TC-EMU-16
   * Set locale to French (fr-FR) and verify date formatting.
   */
  test('@regression @emulation French locale date formatting', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'fr-FR' });
    const page = await context.newPage();
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    const locale = await page.evaluate(() => navigator.language);
    console.log('Browser locale:', locale);
    expect(locale).toBe('fr-FR');

    const formattedDate = await page.evaluate(
      () => new Date(2025, 0, 15).toLocaleDateString()
    );
    console.log('French formatted date:', formattedDate); // e.g., "15/01/2025"
    expect(formattedDate).toContain('15');
    await context.close();
  });

  /**
   * TC-EMU-17
   * Set timezone to Asia/Kolkata (IST, +05:30).
   */
  test('@regression @emulation Asia/Kolkata timezone emulation', async ({ browser }) => {
    const context = await browser.newContext({ timezoneId: 'Asia/Kolkata' });
    const page = await context.newPage();
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');

    const tz = await page.evaluate(
      () => Intl.DateTimeFormat().resolvedOptions().timeZone
    );
    console.log('Browser timezone:', tz);
    expect(tz).toBe('Asia/Kolkata');

    const timeStr = await page.evaluate(
      () => new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' })
    );
    console.log('Current IST time:', timeStr);
    await context.close();
  });
});

// ─── Network Conditions ───────────────────────────────────────────────────────

test.describe('Network Condition Emulation', () => {
  /**
   * TC-EMU-18
   * Simulate offline mode — verify page handles no-network gracefully.
   */
  test('@regression @emulation Offline network condition', async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');

    // Go offline
    await page.context().setOffline(true);
    console.log('Network set to OFFLINE');

    let navigationError = null;
    try {
      await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/pim/viewEmployeeList', {
        timeout: 5000,
      });
    } catch (err) {
      navigationError = err.message;
      console.log('Navigation failed (expected offline):', navigationError.substring(0, 60));
    }

    // Restore network
    await page.context().setOffline(false);
    console.log('Network restored ONLINE');

    expect(navigationError).not.toBeNull();
  });

  /**
   * TC-EMU-19
   * Go offline and back online, verify page loads after reconnect.
   */
  test('@regression @emulation Reconnect after offline mode', async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');

    await page.context().setOffline(true);
    await page.waitForTimeout(500);
    await page.context().setOffline(false);

    // Page should still be loaded from cache
    await expect(page).toHaveURL(/login/);
    console.log('Page still accessible after reconnect');
  });
});
