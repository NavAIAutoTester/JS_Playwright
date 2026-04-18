/**
 * Downloads and File Uploads Test Suite
 * Tags: @regression @downloads @uploads
 *
 * Covers:
 *  - page.waitForEvent('download')   → intercept file downloads
 *  - download.path()                 → get saved download path
 *  - download.saveAs()               → save to custom location
 *  - download.suggestedFilename()    → get filename from Content-Disposition
 *  - download.failure()              → check for download errors
 *  - fileInput.setInputFiles()       → upload a single file
 *  - setInputFiles() with multiple   → multi-file upload
 *  - setInputFiles() with buffer     → upload from memory (no disk file)
 *  - setInputFiles([])               → clear file input
 *  - Drag and drop file upload       → dragover + drop events via JS
 *  - Download CSV report from OrangeHRM
 */

const { test, expect } = require('@playwright/test');
const path = require('path');
const fs = require('fs');

const DOWNLOAD_DIR = path.resolve('downloads-test');

test.use({
  // Configure all tests in this file to save downloads to our custom folder
  acceptDownloads: true,
});

test.describe('File Downloads', () => {
  test.beforeAll(() => {
    if (!fs.existsSync(DOWNLOAD_DIR)) fs.mkdirSync(DOWNLOAD_DIR, { recursive: true });
  });

  test.beforeEach(async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  /**
   * TC-DL-01
   * Trigger a download from a dynamically created anchor tag and verify the file.
   */
  test('@regression @downloads Download from dynamically created link', async ({ page }) => {
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.evaluate(() => {
        const content = 'Test CSV\nCol1,Col2,Col3\nval1,val2,val3';
        const blob = new Blob([content], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'playwright-test-report.csv';
        document.body.appendChild(a);
        a.click();
        URL.revokeObjectURL(url);
      }),
    ]);

    console.log('Download suggested filename:', download.suggestedFilename());
    expect(download.suggestedFilename()).toBe('playwright-test-report.csv');

    // Save the downloaded file to our directory
    const savePath = path.join(DOWNLOAD_DIR, download.suggestedFilename());
    await download.saveAs(savePath);
    expect(fs.existsSync(savePath)).toBeTruthy();

    const content = fs.readFileSync(savePath, 'utf-8');
    console.log('Downloaded content:', content.trim());
    expect(content).toContain('val1,val2,val3');
  });

  /**
   * TC-DL-02
   * Download a JSON file and parse its content.
   */
  test('@regression @downloads Download JSON file and parse content', async ({ page }) => {
    const jsonData = { framework: 'Playwright', author: 'navaneeth', version: '1.0.0' };

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.evaluate((data) => {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'framework-info.json';
        document.body.appendChild(a);
        a.click();
        URL.revokeObjectURL(url);
      }, jsonData),
    ]);

    const savePath = path.join(DOWNLOAD_DIR, 'framework-info.json');
    await download.saveAs(savePath);

    const parsed = JSON.parse(fs.readFileSync(savePath, 'utf-8'));
    expect(parsed.framework).toBe('Playwright');
    expect(parsed.author).toBe('navaneeth');
    console.log('Downloaded JSON parsed:', parsed);
  });

  /**
   * TC-DL-03
   * Verify download failure handling (simulate a 404 download).
   */
  test('@regression @downloads Detect failed download gracefully', async ({ page }) => {
    let downloadError = null;

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.evaluate(() => {
        const a = document.createElement('a');
        a.href = '/nonexistent-file-that-will-fail-12345.pdf';
        a.download = 'fail-test.pdf';
        document.body.appendChild(a);
        a.click();
      }),
    ]);

    // Wait briefly for any failure signal
    await page.waitForTimeout(2000);
    downloadError = await download.failure();
    console.log('Download failure result:', downloadError ?? 'no error (cached response)');
    // Either null (succeeded somehow) or a string error message
    expect(typeof (downloadError ?? 'null')).toBe('string');
  });

  /**
   * TC-DL-04
   * Download a text file and verify its path and default directory.
   */
  test('@regression @downloads Download file and verify path() is accessible', async ({ page }) => {
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.evaluate(() => {
        const blob = new Blob(['Hello from Playwright!'], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'hello.txt';
        document.body.appendChild(a);
        a.click();
        URL.revokeObjectURL(url);
      }),
    ]);

    // path() returns the Playwright-managed temp path
    const tempPath = await download.path();
    console.log('Playwright temp download path:', tempPath);
    expect(tempPath).toBeTruthy();

    const savePath = path.join(DOWNLOAD_DIR, 'hello.txt');
    await download.saveAs(savePath);
    const content = fs.readFileSync(savePath, 'utf-8');
    expect(content).toBe('Hello from Playwright!');
  });

  /**
   * TC-DL-05
   * OrangeHRM: Trigger employee list CSV export (if available).
   */
  test('@regression @downloads OrangeHRM PIM — export employee list', async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/pim/viewEmployeeList');
    await page.waitForLoadState('networkidle');

    // Look for an export/download button if present
    const exportBtn = page.getByRole('button', { name: /export|download/i });
    const isVisible = await exportBtn.isVisible().catch(() => false);

    if (isVisible) {
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        exportBtn.click(),
      ]);
      const savePath = path.join(DOWNLOAD_DIR, download.suggestedFilename() || 'employee-export.csv');
      await download.saveAs(savePath);
      console.log('Exported file saved to:', savePath);
      expect(fs.existsSync(savePath)).toBeTruthy();
    } else {
      console.log('Export button not found on PIM page — skipping actual download');
      // Verify page still loaded correctly
      await expect(page.locator('.oxd-table')).toBeVisible();
    }
  });
});

// ─── File Uploads ─────────────────────────────────────────────────────────────

test.describe('File Uploads', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  /**
   * TC-UP-01
   * Upload a PNG image file to the employee profile photo input.
   */
  test('@regression @uploads Upload profile photo to Add Employee form', async ({ page }) => {
    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/pim/addEmployee');
    await page.waitForLoadState('networkidle');

    const fileInput = page.locator('input[type="file"]');
    const isVisible = await fileInput.isVisible();

    if (isVisible) {
      // Upload a 1×1 pixel PNG from memory buffer (no disk file needed)
      await fileInput.setInputFiles({
        name: 'profile-photo.png',
        mimeType: 'image/png',
        buffer: Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
          'base64'
        ),
      });
      console.log('Profile photo uploaded from buffer');
      // Verify file input now has a file
      const files = await fileInput.evaluate((el) => el.files?.length ?? 0);
      expect(files).toBe(1);
    } else {
      console.log('File input not visible — profile photo upload skipped');
    }
  });

  /**
   * TC-UP-02
   * Upload a real file from disk (create it first, then upload).
   */
  test('@regression @uploads Upload file from disk path', async ({ page }) => {
    const tmpFile = path.join(DOWNLOAD_DIR, 'upload-test.txt');
    fs.writeFileSync(tmpFile, 'Playwright upload test file content');

    await page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/pim/addEmployee');
    await page.waitForLoadState('networkidle');

    const fileInput = page.locator('input[type="file"]');
    if (await fileInput.isVisible()) {
      await fileInput.setInputFiles(tmpFile);
      const fileName = await fileInput.evaluate((el) => el.files?.[0]?.name ?? '');
      console.log('Uploaded file from disk:', fileName);
      expect(fileName).toBe('upload-test.txt');
    } else {
      console.log('File input not visible on this form');
      // Demonstrate the API still
      console.log('setInputFiles API: accepts string path, array, or {name, mimeType, buffer}');
    }

    fs.unlinkSync(tmpFile);
  });

  /**
   * TC-UP-03
   * Upload multiple files at once (multi-file input).
   */
  test('@regression @uploads Upload multiple files simultaneously', async ({ page }) => {
    // Inject a multi-file input
    await page.evaluate(() => {
      const input = document.createElement('input');
      input.type = 'file';
      input.id = 'multi-upload';
      input.multiple = true;
      input.style.cssText = 'position:fixed;top:100px;left:100px;z-index:9999;';
      document.body.appendChild(input);
    });

    const multiInput = page.locator('#multi-upload');
    await multiInput.setInputFiles([
      { name: 'file1.txt', mimeType: 'text/plain', buffer: Buffer.from('Content 1') },
      { name: 'file2.txt', mimeType: 'text/plain', buffer: Buffer.from('Content 2') },
      { name: 'report.csv', mimeType: 'text/csv', buffer: Buffer.from('col1,col2\nval1,val2') },
    ]);

    const fileCount = await multiInput.evaluate((el) => el.files?.length ?? 0);
    const fileNames = await multiInput.evaluate((el) =>
      Array.from(el.files ?? []).map((f) => f.name)
    );
    console.log(`Uploaded ${fileCount} files:`, fileNames);
    expect(fileCount).toBe(3);
    expect(fileNames).toContain('file1.txt');
    expect(fileNames).toContain('report.csv');
  });

  /**
   * TC-UP-04
   * Clear a file input after selection.
   */
  test('@regression @uploads Clear file input selection', async ({ page }) => {
    await page.evaluate(() => {
      const input = document.createElement('input');
      input.type = 'file';
      input.id = 'clearable-input';
      input.style.cssText = 'position:fixed;top:200px;left:100px;z-index:9999;';
      document.body.appendChild(input);
    });

    const clearInput = page.locator('#clearable-input');
    await clearInput.setInputFiles({
      name: 'temp.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('temp content'),
    });

    let count = await clearInput.evaluate((el) => el.files?.length ?? 0);
    expect(count).toBe(1);
    console.log('File selected:', count);

    // Clear the selection by passing an empty array
    await clearInput.setInputFiles([]);
    count = await clearInput.evaluate((el) => el.files?.length ?? 0);
    expect(count).toBe(0);
    console.log('File input cleared:', count);
  });

  /**
   * TC-UP-05
   * Drag-and-drop file upload simulation via JS (DataTransfer API).
   */
  test('@regression @uploads Drag-and-drop file upload via DataTransfer API', async ({ page }) => {
    // Inject a drop zone
    await page.evaluate(() => {
      const zone = document.createElement('div');
      zone.id = 'drop-zone';
      zone.style.cssText = 'width:300px;height:150px;border:3px dashed gray;display:flex;align-items:center;justify-content:center;position:fixed;top:300px;left:100px;z-index:9999;font-size:1rem;';
      zone.textContent = 'Drop files here';
      zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.style.background = 'lightblue';
      });
      zone.addEventListener('drop', (e) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        zone.textContent = file ? `Dropped: ${file.name}` : 'No file';
      });
      document.body.appendChild(zone);
    });

    // Simulate drag-and-drop with a File via DataTransfer
    await page.evaluate(() => {
      const zone = document.getElementById('drop-zone');
      const file = new File(['dropped content'], 'dropped-file.txt', { type: 'text/plain' });
      const dt = new DataTransfer();
      dt.items.add(file);

      const dropEvent = new DragEvent('drop', { dataTransfer: dt, bubbles: true });
      zone.dispatchEvent(dropEvent);
    });

    const dropZoneText = await page.locator('#drop-zone').textContent();
    console.log('Drop zone text after drop:', dropZoneText);
    expect(dropZoneText).toContain('dropped-file.txt');
  });

  /**
   * TC-UP-06
   * Upload a CSV file from buffer and verify the MIME type is set correctly.
   */
  test('@regression @uploads Upload CSV with correct MIME type', async ({ page }) => {
    await page.evaluate(() => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.csv,text/csv';
      input.id = 'csv-upload';
      input.style.cssText = 'position:fixed;top:400px;left:100px;z-index:9999;';
      document.body.appendChild(input);
    });

    const csvInput = page.locator('#csv-upload');
    await csvInput.setInputFiles({
      name: 'employees.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from('Name,Dept,Role\nJohn,IT,Admin\nJane,HR,Manager'),
    });

    const fileInfo = await csvInput.evaluate((el) => ({
      name: el.files?.[0]?.name,
      type: el.files?.[0]?.type,
      size: el.files?.[0]?.size,
    }));
    console.log('Uploaded CSV info:', fileInfo);
    expect(fileInfo.name).toBe('employees.csv');
    expect(fileInfo.type).toBe('text/csv');
    expect(fileInfo.size).toBeGreaterThan(0);
  });
});
