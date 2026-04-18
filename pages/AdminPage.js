const BasePage = require('./BasePage');
const AdminLocators = require('../locators/AdminLocators');

/**
 * AdminPage - Page Object for the Admin module
 */
class AdminPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.locators = AdminLocators;
  }

  /**
   * Navigate to Admin User Management
   */
  async goto() {
    await this.page.goto('/web/index.php/admin/viewSystemUsers');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get page title text
   */
  async getPageTitle() {
    return await this.getText(this.locators.pageTitle);
  }

  /**
   * Search user by username
   * @param {string} username
   */
  async searchByUsername(username) {
    const inputs = this.page.locator('input.oxd-input');
    await inputs.first().fill(username);
    await this.page.getByRole('button', { name: 'Search' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get number of rows in the user table
   */
  async getUserCount() {
    return await this.getElementCount(this.locators.tableRows);
  }

  /**
   * Get all usernames from the table
   */
  async getAllUsernames() {
    const rows = await this.page.locator(this.locators.tableRows).all();
    const names = [];
    for (const row of rows) {
      const cells = await row.locator('.oxd-table-cell').allTextContents();
      if (cells.length > 1) names.push(cells[1].trim());
    }
    return names;
  }

  /**
   * Click Add User button
   */
  async clickAddUser() {
    await this.page.getByRole('button', { name: 'Add' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Select user role from dropdown
   * @param {string} role - 'Admin' | 'ESS'
   */
  async selectUserRole(role) {
    await this.page.locator('.oxd-grid-item:nth-child(1) .oxd-select-text').click();
    await this.page.getByRole('option', { name: role }).click();
  }

  /**
   * Select status from dropdown
   * @param {string} status - 'Enabled' | 'Disabled'
   */
  async selectStatus(status) {
    await this.page.locator('.oxd-grid-item:nth-child(3) .oxd-select-text').click();
    await this.page.getByRole('option', { name: status }).click();
  }

  /**
   * Reset search filters
   */
  async resetFilters() {
    await this.page.getByRole('button', { name: 'Reset' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get success toast message
   */
  async getToastMessage() {
    await this.page.waitForSelector(this.locators.successToast, { timeout: 5000 });
    return await this.getText(this.locators.toastMessage);
  }

  /**
   * Confirm delete in modal
   */
  async confirmDelete() {
    await this.page.getByRole('button', { name: 'Yes, Delete' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to Job Titles page
   */
  async gotoJobTitles() {
    await this.page.goto('/web/index.php/admin/viewJobTitleList');
    await this.page.waitForLoadState('networkidle');
  }
}

module.exports = AdminPage;
