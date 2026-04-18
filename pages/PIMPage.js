const BasePage = require('./BasePage');
const PIMLocators = require('../locators/PIMLocators');

/**
 * PIMPage - Page Object for Personnel Information Management module
 */
class PIMPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.locators = PIMLocators;
  }

  /**
   * Navigate to PIM employee list
   */
  async goto() {
    await this.page.goto('/web/index.php/pim/viewEmployeeList');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Click Add Employee button
   */
  async clickAddEmployee() {
    await this.page.getByRole('button', { name: 'Add' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Fill new employee form
   * @param {{ firstName: string, middleName: string, lastName: string }} employeeData
   */
  async fillAddEmployeeForm(employeeData) {
    await this.fill(this.locators.firstNameInput, employeeData.firstName);
    if (employeeData.middleName) {
      await this.fill(this.locators.middleNameInput, employeeData.middleName);
    }
    await this.fill(this.locators.lastNameInput, employeeData.lastName);
  }

  /**
   * Save employee form
   */
  async saveEmployee() {
    await this.page.getByRole('button', { name: 'Save' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Search employee by name
   * @param {string} name
   */
  async searchEmployeeByName(name) {
    await this.fill(this.locators.employeeNameInput, name);
    await this.page.waitForTimeout(1000); // wait for autocomplete
    await this.page.getByRole('button', { name: 'Search' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get count of rows in employee table
   */
  async getEmployeeCount() {
    return await this.getElementCount(this.locators.tableRows);
  }

  /**
   * Get all employee names from table
   */
  async getAllEmployeeNames() {
    const rows = await this.page.locator(this.locators.tableRows).all();
    const names = [];
    for (const row of rows) {
      const cells = await row.locator('.oxd-table-cell').allTextContents();
      if (cells.length > 2) names.push(cells[1].trim());
    }
    return names;
  }

  /**
   * Click edit for first employee in table
   */
  async clickEditFirstEmployee() {
    const editBtn = this.page.locator('.oxd-table-body .oxd-table-row').first()
      .locator('button.oxd-icon-button').first();
    await editBtn.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Select all employees via checkbox
   */
  async selectAllEmployees() {
    await this.page.locator(this.locators.selectAllCheckbox).check();
  }

  /**
   * Reset search filters
   */
  async resetFilters() {
    await this.page.getByRole('button', { name: 'Reset' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get record count text
   */
  async getRecordCountText() {
    return await this.getText('.oxd-text.oxd-text--span');
  }

  /**
   * Enable Create Login Details toggle
   */
  async enableLoginDetails() {
    const toggle = this.page.locator(this.locators.createLoginDetailsToggle);
    const isChecked = await toggle.isChecked();
    if (!isChecked) await toggle.click();
  }
}

module.exports = PIMPage;
