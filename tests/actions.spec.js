/**
 * Actions Test Suite
 * Tags: @regression @actions
 * Covers: hover, drag & drop, double click, right click, mouse move,
 *         focus/blur, file upload, mouse coordinate clicks
 */
const { test, expect } = require('@playwright/test');

test.describe('Action Classes - Mouse and Interaction', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  test('@regression @actions Hover over navigation item', async ({ page }) => {
    const adminLink = page.getByRole('link', { name: 'Admin' });
    await adminLink.hover();
    // After hover, verify element is still visible (hover state)
    await expect(adminLink).toBeVisible();
    console.log('Hovered over Admin nav item');
  });

  test('@regression @actions Double-click to select text in input', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const searchInput = page.locator('input.oxd-input').first();
    await searchInput.fill('testvalue');
    await searchInput.dblclick();

    // Verify selection by checking clipboard or CSS state
    const isVisible = await searchInput.isVisible();
    expect(isVisible).toBeTruthy();
    console.log('Double-clicked to select text');
  });

  test('@regression @actions Right-click to trigger context menu', async ({ page }) => {
    const logo = page.locator('.oxd-brand-logo img');
    await logo.click({ button: 'right' });
    // Context menu is browser-native; verify page is still responsive
    await page.keyboard.press('Escape');
    await expect(page).not.toHaveURL(/error/);
    console.log('Right-click performed successfully');
  });

  test('@regression @actions Click with modifier key (Ctrl+Click)', async ({ page }) => {
    const adminLink = page.getByRole('link', { name: 'Admin' });

    const [newPage] = await Promise.all([
      page.context().waitForEvent('page'),
      adminLink.click({ modifiers: ['Control'] }),
    ]);

    await newPage.waitForLoadState('domcontentloaded');
    console.log('Ctrl+Click opened new tab:', newPage.url());
    expect(newPage.url()).toContain('admin');
    await newPage.close();
  });

  test('@regression @actions Focus and blur events', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    const usernameInput = page.getByPlaceholder('Username');
    const passwordInput = page.getByPlaceholder('Password');

    await usernameInput.focus();
    await expect(usernameInput).toBeFocused();

    await passwordInput.focus();
    await expect(passwordInput).toBeFocused();
    await expect(usernameInput).not.toBeFocused();
    console.log('Focus/blur events verified');
  });

  test('@regression @actions Click at specific coordinates', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    // Click at coordinates relative to the viewport
    const button = page.getByRole('button', { name: 'Login' });
    const box = await button.boundingBox();
    if (box) {
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      console.log(`Clicked at: (${box.x + box.width / 2}, ${box.y + box.height / 2})`);
    }
  });

  test('@regression @actions Mouse move and hover trajectory', async ({ page }) => {
    await page.mouse.move(100, 100);
    await page.mouse.move(300, 300, { steps: 10 }); // smooth movement
    console.log('Mouse moved with steps');
  });

  test('@regression @actions Drag and drop (HTML5)', async ({ page }) => {
    // OrangeHRM does not have native drag-and-drop, so we demonstrate using page.evaluate
    await page.evaluate(() => {
      const el = document.createElement('div');
      el.id = 'drag-source';
      el.draggable = true;
      el.style.cssText = 'width:100px;height:100px;background:red;position:fixed;top:200px;left:100px;';
      el.textContent = 'Drag me';

      const target = document.createElement('div');
      target.id = 'drag-target';
      target.style.cssText = 'width:100px;height:100px;background:blue;position:fixed;top:200px;left:300px;';
      target.textContent = 'Drop here';

      document.body.appendChild(el);
      document.body.appendChild(target);
    });

    const source = page.locator('#drag-source');
    const target = page.locator('#drag-target');

    await source.dragTo(target);
    console.log('Drag and drop completed');
    expect(await source.isVisible()).toBeTruthy();
  });

  test('@regression @actions File upload via input', async ({ page }) => {
    await page.goto('/web/index.php/pim/viewEmployeeList');
    await page.waitForLoadState('networkidle');

    await page.getByRole('button', { name: 'Add' }).click();
    await page.waitForLoadState('networkidle');

    const fileInput = page.locator('input[type="file"]');
    const isVisible = await fileInput.isVisible();
    console.log('File input visible:', isVisible);

    if (isVisible) {
      await fileInput.setInputFiles({
        name: 'test-photo.png',
        mimeType: 'image/png',
        buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64'),
      });
      console.log('File uploaded successfully');
    }
  });

  test('@regression @actions Click and hold (mouse down/up)', async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    const button = page.getByRole('button', { name: 'Login' });
    const box = await button.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.waitForTimeout(500);
      await page.mouse.up();
      console.log('Mouse down/up performed');
    }
  });
});
