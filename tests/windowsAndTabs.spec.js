/**
 * Windows and Tabs Test Suite
 * Tags: @regression @windows
 * Covers: new tab, new window, popup handling, context isolation
 */
const { test, expect } = require('@playwright/test');

test.describe('Windows and Tabs Handling', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  test('@regression @windows Open new tab via JS and switch context', async ({ page, context }) => {
    // Open new tab using JS
    const [newPage] = await Promise.all([
      context.waitForEvent('page'),
      page.evaluate(() => window.open('https://opensource-demo.orangehrmlive.com', '_blank')),
    ]);

    await newPage.waitForLoadState('domcontentloaded');
    const newPageTitle = await newPage.title();
    console.log('New Tab Title:', newPageTitle);
    expect(newPageTitle).toContain('OrangeHRM');

    // Interact with new tab
    await newPage.bringToFront();
    const url = newPage.url();
    expect(url).toContain('orangehrmlive');

    await newPage.close();

    // Switch back to original page
    await page.bringToFront();
    await expect(page).toHaveURL(/dashboard/);
  });

  test('@regression @windows Handle popup window from link click', async ({ page, context }) => {
    // Navigate to a page with external links
    await page.goto('/web/index.php/auth/login');

    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      page.evaluate(() => {
        const a = document.createElement('a');
        a.href = 'https://www.orangehrm.com';
        a.target = '_blank';
        document.body.appendChild(a);
        a.click();
      }),
    ]);

    await popup.waitForLoadState('domcontentloaded');
    console.log('Popup URL:', popup.url());
    expect(popup.url()).toContain('orangehrm');
    await popup.close();
  });

  test('@regression @windows Multiple tabs - switch between them', async ({ page, context }) => {
    // Open multiple tabs
    const tab2 = await context.newPage();
    await tab2.goto('/web/index.php/pim/viewEmployeeList');
    await tab2.waitForLoadState('networkidle');

    const tab3 = await context.newPage();
    await tab3.goto('/web/index.php/admin/viewSystemUsers');
    await tab3.waitForLoadState('networkidle');

    // Verify each tab has correct URL
    expect(page.url()).toContain('dashboard');
    expect(tab2.url()).toContain('pim');
    expect(tab3.url()).toContain('admin');

    // List all pages
    const allPages = context.pages();
    console.log(`Total open tabs: ${allPages.length}`);
    expect(allPages.length).toBe(3);

    // Bring tab2 to front and verify title
    await tab2.bringToFront();
    await expect(tab2.locator('.oxd-topbar-header-breadcrumb h6')).toBeVisible();

    await tab3.close();
    await tab2.close();
  });

  test('@regression @windows Isolated browser context - new window', async ({ browser }) => {
    // Create isolated context (different session)
    const context1 = await browser.newContext();
    const context2 = await browser.newContext();

    const page1 = await context1.newPage();
    const page2 = await context2.newPage();

    // Both navigate independently
    await page1.goto('/web/index.php/auth/login');
    await page2.goto('/web/index.php/auth/login');

    // Verify both see login page
    await expect(page1.getByRole('button', { name: 'Login' })).toBeVisible();
    await expect(page2.getByRole('button', { name: 'Login' })).toBeVisible();

    // Login in context1 only
    await page1.fill('[placeholder="Username"]', 'Admin');
    await page1.fill('[placeholder="Password"]', 'admin123');
    await page1.getByRole('button', { name: 'Login' }).click();
    await page1.waitForURL(/dashboard/);

    // page2 should still be on login (isolated session)
    expect(page2.url()).toContain('login');

    await context1.close();
    await context2.close();
  });

  test('@regression @windows Get all page URLs in context', async ({ context, page }) => {
    const tab2 = await context.newPage();
    await tab2.goto('/web/index.php/pim/viewEmployeeList');

    const pages = context.pages();
    const urls = pages.map((p) => p.url());
    console.log('All open URLs:', urls);
    expect(urls.length).toBeGreaterThan(1);
    await tab2.close();
  });
});
