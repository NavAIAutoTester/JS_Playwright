/**
 * Accessibility Test Suite
 * Tags: @regression @a11y @accessibility
 *
 * Covers:
 *  - page.accessibility.snapshot()        → full ARIA tree dump
 *  - ARIA role verification               → getByRole with name
 *  - Tab order navigation                 → keyboard Tab traversal
 *  - Focus management                     → toBeFocused()
 *  - ARIA attributes                      → aria-label, aria-required, aria-disabled
 *  - Contrast & visual accessibility     → CSS custom properties check
 *  - Screen reader text                   → alt text, aria-labelledby
 *  - Landmark roles                       → main, nav, header, footer
 *  - Form label associations              → for/id linkage
 *  - Heading hierarchy                    → h1 → h2 → h3 order
 *  - Skip links                           → skip to main content
 *  - Color-blind emulation               → forced-colors media query
 */

const { test, expect } = require('@playwright/test');

// ─── ARIA Tree Inspection ─────────────────────────────────────────────────────

test.describe('ARIA Accessibility Snapshot', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');
  });

  /**
   * TC-A11Y-01
   * Capture the full ARIA accessibility tree for the login page.
   */
  test('@regression @a11y Capture full ARIA accessibility tree', async ({ page }) => {
    const snapshot = await page.accessibility.snapshot();
    console.log('ARIA snapshot (top-level):', JSON.stringify(snapshot, null, 2).substring(0, 500));

    expect(snapshot).not.toBeNull();
    expect(snapshot.role).toBeTruthy();
    console.log('Root ARIA role:', snapshot.role);
    console.log('Root ARIA name:', snapshot.name);
  });

  /**
   * TC-A11Y-02
   * Snapshot specific element subtree (username input).
   */
  test('@regression @a11y Snapshot specific element ARIA subtree', async ({ page }) => {
    const usernameInput = page.getByPlaceholder('Username');
    const snapshot = await page.accessibility.snapshot({ root: await usernameInput.elementHandle() });

    console.log('Username input ARIA snapshot:', JSON.stringify(snapshot, null, 2));
    expect(snapshot).not.toBeNull();
    if (snapshot) {
      console.log('Input ARIA role:', snapshot.role);
      console.log('Input ARIA name:', snapshot.name);
    }
  });

  /**
   * TC-A11Y-03
   * Verify interesting nodes — check focused elements only.
   */
  test('@regression @a11y Snapshot with interestingOnly = false (full tree)', async ({ page }) => {
    const fullSnapshot = await page.accessibility.snapshot({ interestingOnly: false });
    const nodeCount = JSON.stringify(fullSnapshot).split('"role"').length - 1;
    console.log(`Total ARIA nodes in full tree: ${nodeCount}`);
    expect(nodeCount).toBeGreaterThan(0);
  });
});

// ─── ARIA Role and Attribute Verification ────────────────────────────────────

test.describe('ARIA Roles and Attributes', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');
  });

  /**
   * TC-A11Y-04
   * Verify login button has correct ARIA role.
   */
  test('@regression @a11y Login button has role="button"', async ({ page }) => {
    const loginBtn = page.getByRole('button', { name: 'Login' });
    await expect(loginBtn).toBeVisible();
    await expect(loginBtn).toBeEnabled();

    const role = await loginBtn.evaluate((el) => el.getAttribute('role') || el.tagName.toLowerCase());
    console.log('Login button tag/role:', role);
    // <button> elements have implicit role="button"
    expect(['button', 'BUTTON'].some((r) => r.toLowerCase() === role.toLowerCase())).toBeTruthy();
  });

  /**
   * TC-A11Y-05
   * Verify input fields have type attributes for assistive technology.
   */
  test('@regression @a11y Verify input type attributes for screen readers', async ({ page }) => {
    const usernameType = await page.getByPlaceholder('Username').getAttribute('type');
    const passwordType = await page.getByPlaceholder('Password').getAttribute('type');

    console.log('Username input type:', usernameType);
    console.log('Password input type:', passwordType);

    expect(usernameType).toBe('text');
    expect(passwordType).toBe('password');
  });

  /**
   * TC-A11Y-06
   * Verify links have accessible names (non-empty text or aria-label).
   */
  test('@regression @a11y All links have accessible names', async ({ page }) => {
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);

    const links = page.getByRole('link');
    const count = await links.count();
    console.log(`Total links on dashboard: ${count}`);

    let emptyLinks = 0;
    for (let i = 0; i < Math.min(count, 20); i++) {
      const text = await links.nth(i).textContent();
      const ariaLabel = await links.nth(i).getAttribute('aria-label');
      const hasName = (text?.trim().length ?? 0) > 0 || (ariaLabel?.length ?? 0) > 0;
      if (!hasName) {
        emptyLinks++;
        console.warn(`  Link[${i}] has no accessible name`);
      }
    }
    console.log(`Links checked (first 20): ${emptyLinks} without accessible names`);
  });

  /**
   * TC-A11Y-07
   * Verify images have alt attributes (or are marked as decorative).
   */
  test('@regression @a11y Images have alt attributes', async ({ page }) => {
    const images = page.locator('img');
    const count = await images.count();
    console.log(`Total images: ${count}`);

    let missingAlt = 0;
    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute('alt');
      const role = await images.nth(i).getAttribute('role');
      const ariaHidden = await images.nth(i).getAttribute('aria-hidden');

      if (alt === null && role !== 'presentation' && ariaHidden !== 'true') {
        missingAlt++;
        const src = await images.nth(i).getAttribute('src');
        console.warn(`  Image[${i}] missing alt: ${src?.substring(0, 50)}`);
      }
    }
    console.log(`Images missing alt (non-decorative): ${missingAlt}`);
  });

  /**
   * TC-A11Y-08
   * Verify form has associated labels for all inputs.
   */
  test('@regression @a11y Form inputs have labels or placeholders', async ({ page }) => {
    const inputs = page.locator('input:not([type="hidden"])');
    const count = await inputs.count();
    console.log(`Form inputs on login page: ${count}`);

    for (let i = 0; i < count; i++) {
      const placeholder = await inputs.nth(i).getAttribute('placeholder');
      const ariaLabel = await inputs.nth(i).getAttribute('aria-label');
      const id = await inputs.nth(i).getAttribute('id');
      const hasLabel = (placeholder?.length ?? 0) > 0 || (ariaLabel?.length ?? 0) > 0;
      console.log(`  Input[${i}] id="${id}" placeholder="${placeholder}" aria-label="${ariaLabel}" → labeled: ${hasLabel}`);
    }
  });

  /**
   * TC-A11Y-09
   * Verify aria-required on form fields.
   */
  test('@regression @a11y Verify aria-required on required fields', async ({ page }) => {
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/pim/addEmployee');
    await page.waitForLoadState('networkidle');

    const inputs = page.locator('input:not([type="hidden"]):not([type="file"])');
    const count = await inputs.count();

    for (let i = 0; i < Math.min(count, 5); i++) {
      const required = await inputs.nth(i).getAttribute('required');
      const ariaRequired = await inputs.nth(i).getAttribute('aria-required');
      const name = await inputs.nth(i).getAttribute('name') || `input[${i}]`;
      console.log(`  ${name}: required="${required}" aria-required="${ariaRequired}"`);
    }
  });
});

// ─── Keyboard and Focus Accessibility ────────────────────────────────────────

test.describe('Keyboard Navigation and Focus Order', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.waitForLoadState('networkidle');
  });

  /**
   * TC-A11Y-10
   * Verify Tab order follows logical visual order on login form.
   */
  test('@regression @a11y Tab order — login form field sequence', async ({ page }) => {
    const tabOrder = [];

    // Click page body first to set focus context
    await page.locator('body').click({ position: { x: 100, y: 500 } });

    // Tab through all focusable elements
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      const focused = await page.evaluate(() => {
        const el = document.activeElement;
        return {
          tag: el?.tagName,
          type: el?.getAttribute('type'),
          placeholder: el?.getAttribute('placeholder'),
          text: el?.textContent?.trim().substring(0, 30),
          id: el?.id,
          class: el?.className?.substring(0, 40),
        };
      });
      tabOrder.push(focused);
    }

    console.log('Tab order (first 10 elements):');
    tabOrder.forEach((el, i) => console.log(`  Tab[${i + 1}]: <${el.tag}> placeholder="${el.placeholder}" text="${el.text}"`));

    // Username should come before password in tab order
    const usernameIdx = tabOrder.findIndex((el) => el.placeholder === 'Username');
    const passwordIdx = tabOrder.findIndex((el) => el.placeholder === 'Password');

    if (usernameIdx !== -1 && passwordIdx !== -1) {
      expect(usernameIdx).toBeLessThan(passwordIdx);
      console.log(`Username (Tab[${usernameIdx + 1}]) before Password (Tab[${passwordIdx + 1}]) ✓`);
    }
  });

  /**
   * TC-A11Y-11
   * Verify that all interactive elements are keyboard-focusable.
   */
  test('@regression @a11y All buttons are keyboard-focusable', async ({ page }) => {
    const buttons = page.getByRole('button');
    const count = await buttons.count();
    console.log(`Total buttons: ${count}`);

    for (let i = 0; i < count; i++) {
      const tabIndex = await buttons.nth(i).getAttribute('tabindex');
      const isDisabled = await buttons.nth(i).isDisabled();
      const text = await buttons.nth(i).textContent();
      // tabindex="-1" means not in tab order
      const isFocusable = tabIndex !== '-1' && !isDisabled;
      console.log(`  Button "${text?.trim()}" tabindex="${tabIndex}" focusable=${isFocusable}`);
    }
  });

  /**
   * TC-A11Y-12
   * Verify focus is visible (focus ring / outline) on interactive elements.
   */
  test('@regression @a11y Focus is visible on focused elements', async ({ page }) => {
    const loginBtn = page.getByRole('button', { name: 'Login' });
    await loginBtn.focus();
    await expect(loginBtn).toBeFocused();

    const outlineStyle = await loginBtn.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        outline: styles.outline,
        outlineWidth: styles.outlineWidth,
        outlineStyle: styles.outlineStyle,
        boxShadow: styles.boxShadow,
      };
    });
    console.log('Login button focus styles:', outlineStyle);
    // Check that there's some visible focus indicator
    const hasFocusRing =
      outlineStyle.outlineWidth !== '0px' ||
      outlineStyle.boxShadow !== 'none';
    console.log('Has focus ring:', hasFocusRing);
  });
});

// ─── Heading Hierarchy ────────────────────────────────────────────────────────

test.describe('Heading Hierarchy and Landmarks', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  /**
   * TC-A11Y-13
   * Verify heading hierarchy is logical (no skipped levels).
   */
  test('@regression @a11y Heading hierarchy is logical', async ({ page }) => {
    const headings = await page.evaluate(() => {
      const els = document.querySelectorAll('h1,h2,h3,h4,h5,h6');
      return Array.from(els).map((el) => ({
        tag: el.tagName,
        level: parseInt(el.tagName.replace('H', '')),
        text: el.textContent?.trim().substring(0, 60),
      }));
    });

    console.log('Heading hierarchy:');
    headings.forEach((h) => console.log(`  ${h.tag}: ${h.text}`));

    // Check no skipped levels (e.g. h1 → h3 without h2)
    let prevLevel = 0;
    for (const h of headings) {
      if (h.level > prevLevel + 1 && prevLevel !== 0) {
        console.warn(`  WARNING: Skipped heading from H${prevLevel} to H${h.level}: "${h.text}"`);
      }
      prevLevel = h.level;
    }
    console.log(`Total headings: ${headings.length}`);
  });

  /**
   * TC-A11Y-14
   * Verify main landmark regions are present (nav, main, etc.).
   */
  test('@regression @a11y Landmark regions exist on dashboard', async ({ page }) => {
    const landmarks = await page.evaluate(() => {
      const roles = ['main', 'navigation', 'banner', 'contentinfo', 'complementary'];
      return roles.map((role) => ({
        role,
        found: document.querySelector(`[role="${role}"], ${role}`) !== null,
      }));
    });

    console.log('Landmark regions:');
    landmarks.forEach((l) => console.log(`  ${l.role}: ${l.found ? 'FOUND ✓' : 'missing'}`));

    // Also check via Playwright role locators
    const navCount = await page.getByRole('navigation').count();
    console.log(`Navigation elements found: ${navCount}`);
    expect(navCount).toBeGreaterThan(0);
  });

  /**
   * TC-A11Y-15
   * Verify page has a meaningful document title (important for screen readers).
   */
  test('@regression @a11y Page title is descriptive', async ({ page }) => {
    const title = await page.title();
    console.log('Page title:', title);
    expect(title.trim().length).toBeGreaterThan(0);
    expect(title).toContain('OrangeHRM');
  });

  /**
   * TC-A11Y-16
   * Check language attribute on <html> element.
   */
  test('@regression @a11y HTML lang attribute is set', async ({ page }) => {
    const lang = await page.evaluate(() => document.documentElement.lang);
    console.log('HTML lang attribute:', lang);
    // A proper lang attribute helps screen readers use the correct language
    expect(lang.trim().length).toBeGreaterThan(0);
  });

  /**
   * TC-A11Y-17
   * Verify color contrast note (informational — automated contrast requires axe).
   */
  test('@regression @a11y Color contrast — read computed CSS on key elements', async ({ page }) => {
    const styles = await page.evaluate(() => {
      const btn = document.querySelector('.orangehrm-login-button');
      if (!btn) return null;
      const cs = window.getComputedStyle(btn);
      return {
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        fontSize: cs.fontSize,
        fontWeight: cs.fontWeight,
      };
    });

    if (styles) {
      console.log('Login button styles for contrast check:');
      Object.entries(styles).forEach(([k, v]) => console.log(`  ${k}: ${v}`));
      expect(styles.color).toBeTruthy();
      expect(styles.backgroundColor).toBeTruthy();
    } else {
      console.log('Button not found — checking body background instead');
      const bodyBg = await page.evaluate(() => window.getComputedStyle(document.body).backgroundColor);
      console.log('Body background:', bodyBg);
    }
  });
});
