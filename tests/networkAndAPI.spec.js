/**
 * Network Interception and API Test Suite
 * Tags: @regression @network @api
 * Covers: route interception, mock responses, API monitoring,
 *         request/response inspection, network conditions
 */
const { test, expect } = require('@playwright/test');

test.describe('Network Interception and API Monitoring', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
  });

  test('@regression @network Monitor all network requests', async ({ page }) => {
    const requests = [];
    page.on('request', (req) => {
      requests.push({ url: req.url(), method: req.method() });
    });

    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    console.log(`Total requests captured: ${requests.length}`);
    expect(requests.length).toBeGreaterThan(0);
    const urls = requests.map((r) => r.url);
    console.log('First 5 request URLs:', urls.slice(0, 5));
  });

  test('@regression @network Monitor all network responses', async ({ page }) => {
    const responses = [];
    page.on('response', (resp) => {
      responses.push({ url: resp.url(), status: resp.status() });
    });

    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    console.log(`Total responses captured: ${responses.length}`);
    const failedResponses = responses.filter((r) => r.status >= 400);
    console.log('Failed responses:', failedResponses);
    expect(failedResponses.length).toBe(0);
  });

  test('@regression @api Intercept and mock API response', async ({ page }) => {
    // Intercept the users API call and return a custom response
    await page.route('**/api/v2/admin/users**', async (route) => {
      const mockData = {
        data: [
          { id: 1, userName: 'MockAdmin', role: { displayName: 'Admin' }, status: true },
          { id: 2, userName: 'MockUser', role: { displayName: 'ESS' }, status: true },
        ],
        meta: { total: 2 },
      };
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(mockData),
      });
    });

    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');
    console.log('API response mocked successfully');
  });

  test('@regression @network Block image requests to speed up tests', async ({ page }) => {
    await page.route('**/*.{png,jpg,jpeg,gif,svg,webp}', (route) => route.abort());

    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const images = page.locator('img');
    const count = await images.count();
    console.log(`Images on page (some may be blocked): ${count}`);
  });

  test('@regression @network Modify request headers', async ({ page }) => {
    await page.route('**/*', async (route) => {
      const headers = {
        ...route.request().headers(),
        'x-playwright-test': 'navaneeth-automation',
      };
      await route.continue({ headers });
    });

    await page.goto('/web/index.php/pim/viewEmployeeList');
    await page.waitForLoadState('networkidle');
    console.log('Custom header added to all requests');
  });

  test('@regression @api Direct API call using request context', async ({ request }) => {
    // Use Playwright's API request context for direct REST API calls
    const response = await request.get(
      'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login'
    );
    expect(response.status()).toBe(200);
    const body = await response.text();
    expect(body).toContain('OrangeHRM');
    console.log('Direct API GET status:', response.status());
  });

  test('@regression @network Wait for specific API response', async ({ page }) => {
    const [response] = await Promise.all([
      page.waitForResponse(
        (resp) => resp.url().includes('viewSystemUsers') && resp.status() === 200
      ),
      page.goto('/web/index.php/admin/viewSystemUsers'),
    ]);

    expect(response.ok()).toBeTruthy();
    console.log('API response status:', response.status());
    console.log('Response URL:', response.url());
  });

  test('@regression @network Log request timing', async ({ page }) => {
    const timings = [];

    page.on('requestfinished', async (req) => {
      const timing = req.timing();
      timings.push({
        url: req.url(),
        duration: timing.responseEnd - timing.requestStart,
      });
    });

    await page.goto('/web/index.php/admin/viewSystemUsers');
    await page.waitForLoadState('networkidle');

    const slowRequests = timings.filter((t) => t.duration > 1000);
    console.log(`Slow requests (>1s): ${slowRequests.length}`);
    console.log('All request timings count:', timings.length);
  });

  test('@regression @network Abort specific request type', async ({ page }) => {
    await page.route('**/*.css', (route) => {
      console.log('Blocking CSS:', route.request().url());
      route.abort();
    });

    await page.goto('/web/index.php/auth/login');
    await page.waitForLoadState('domcontentloaded');
    console.log('CSS requests blocked - page still loaded');
  });
});
