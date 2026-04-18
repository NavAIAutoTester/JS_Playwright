const { test: base, expect } = require('@playwright/test');
const LoginPage = require('../pages/LoginPage');
const DashboardPage = require('../pages/DashboardPage');
const PIMPage = require('../pages/PIMPage');
const AdminPage = require('../pages/AdminPage');
const userData = require('../test-data/users.json');

/**
 * Extended Playwright fixtures
 * Provides pre-configured page objects and authenticated sessions
 */
const test = base.extend({

  // ─── Page Object Fixtures ──────────────────────────────────────────────────

  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  dashboardPage: async ({ page }, use) => {
    const dashboardPage = new DashboardPage(page);
    await use(dashboardPage);
  },

  pimPage: async ({ page }, use) => {
    const pimPage = new PIMPage(page);
    await use(pimPage);
  },

  adminPage: async ({ page }, use) => {
    const adminPage = new AdminPage(page);
    await use(adminPage);
  },

  // ─── Authenticated Session Fixtures ───────────────────────────────────────

  /**
   * Provides a page already logged in as Admin
   */
  authenticatedPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(userData.admin.username, userData.admin.password);
    await page.waitForURL('**/dashboard**');
    await use(page);
  },

  /**
   * Provides a DashboardPage already authenticated
   */
  authenticatedDashboard: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(userData.admin.username, userData.admin.password);
    await page.waitForURL('**/dashboard**');
    const dashboardPage = new DashboardPage(page);
    await use(dashboardPage);
  },

  /**
   * Provides PIMPage already authenticated
   */
  authenticatedPIM: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(userData.admin.username, userData.admin.password);
    await page.waitForURL('**/dashboard**');
    const pimPage = new PIMPage(page);
    await pimPage.goto();
    await use(pimPage);
  },

  /**
   * Provides AdminPage already authenticated
   */
  authenticatedAdmin: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(userData.admin.username, userData.admin.password);
    await page.waitForURL('**/dashboard**');
    const adminPage = new AdminPage(page);
    await adminPage.goto();
    await use(adminPage);
  },

  // ─── Test Data Fixtures ───────────────────────────────────────────────────

  userData: async ({}, use) => {
    await use(userData);
  },

  adminCredentials: async ({}, use) => {
    await use(userData.admin);
  },

  newEmployeeData: async ({}, use) => {
    await use({
      firstName: 'Test',
      middleName: 'Auto',
      lastName: `User_${Date.now()}`,
    });
  },
});

module.exports = { test, expect };
