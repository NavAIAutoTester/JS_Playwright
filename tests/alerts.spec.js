/**
 * Alert / Dialog Handling Test Suite
 * Tags: @regression @alerts
 * Covers: alert accept, dismiss, prompt, confirm, custom dialog text
 */
const { test, expect } = require('@playwright/test');

test.describe('Alert and Dialog Handling', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  test('@regression @alerts Accept a JavaScript alert dialog', async ({ page }) => {
    let alertMessage = '';

    page.once('dialog', async (dialog) => {
      alertMessage = dialog.message();
      console.log(`Alert type: ${dialog.type()}, Message: ${dialog.message()}`);
      await dialog.accept();
    });

    await page.evaluate(() => alert('This is a test alert!'));
    await page.waitForTimeout(500);
    expect(alertMessage).toBe('This is a test alert!');
  });

  test('@regression @alerts Dismiss a JavaScript confirm dialog', async ({ page }) => {
    let dialogDismissed = false;

    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('confirm');
      console.log(`Confirm dialog: ${dialog.message()}`);
      await dialog.dismiss();
      dialogDismissed = true;
    });

    const result = await page.evaluate(() => confirm('Are you sure you want to delete?'));
    await page.waitForTimeout(500);
    expect(result).toBeFalsy();
    expect(dialogDismissed).toBeTruthy();
  });

  test('@regression @alerts Accept a JavaScript confirm dialog', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('confirm');
      await dialog.accept();
    });

    const result = await page.evaluate(() => confirm('Confirm action?'));
    await page.waitForTimeout(500);
    expect(result).toBeTruthy();
  });

  test('@regression @alerts Handle prompt dialog and provide input', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      expect(dialog.type()).toBe('prompt');
      console.log(`Prompt default: ${dialog.defaultValue()}`);
      await dialog.accept('navaneeth');
    });

    const result = await page.evaluate(() => prompt('Enter your name:', 'default'));
    await page.waitForTimeout(500);
    expect(result).toBe('navaneeth');
  });

  test('@regression @alerts Dismiss prompt dialog returns null', async ({ page }) => {
    page.once('dialog', async (dialog) => {
      await dialog.dismiss();
    });

    const result = await page.evaluate(() => prompt('Enter something:'));
    await page.waitForTimeout(500);
    expect(result).toBeNull();
  });

  test('@regression @alerts Handle OrangeHRM delete confirmation modal', async ({ page }) => {
    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    // Check if there are rows to work with
    const rowCount = await page.locator('.oxd-table-body .oxd-table-row').count();
    if (rowCount === 0) {
      test.skip('No rows available to test delete modal');
    }

    // Click delete icon on first row
    const deleteBtn = page.locator('.oxd-table-body .oxd-table-row')
      .first()
      .locator('button.oxd-icon-button')
      .nth(1);

    await deleteBtn.click();

    // Wait for confirmation modal
    const modal = page.locator('.orangehrm-dialog-modal');
    await expect(modal).toBeVisible();

    const modalText = await modal.textContent();
    console.log('Modal text:', modalText);
    expect(modalText).toContain('Are you Sure?');

    // Click Cancel (don't actually delete)
    await page.getByRole('button', { name: 'No, Cancel' }).click();
    await expect(modal).not.toBeVisible();
  });

  test('@regression @alerts Handle beforeunload event', async ({ page }) => {
    page.on('dialog', async (dialog) => {
      if (dialog.type() === 'beforeunload') {
        await dialog.accept();
      }
    });

    await page.evaluate(() => {
      window.addEventListener('beforeunload', (e) => {
        e.preventDefault();
        e.returnValue = '';
      });
    });

    // Navigate away to trigger beforeunload
    await page.goto('/web/index.php/auth/login');
    await expect(page).toHaveURL(/login/);
  });

  test('@regression @alerts Capture alert text before accepting', async ({ page }) => {
    const messages = [];

    page.on('dialog', async (dialog) => {
      messages.push(dialog.message());
      await dialog.accept();
    });

    await page.evaluate(() => {
      alert('First alert');
    });
    await page.waitForTimeout(200);
    await page.evaluate(() => {
      alert('Second alert');
    });
    await page.waitForTimeout(200);

    console.log('Captured alert messages:', messages);
    expect(messages).toContain('First alert');
    expect(messages).toContain('Second alert');
  });
});
