const BasePage = require('./BasePage');
const DashboardLocators = require('../locators/DashboardLocators');

/**
 * DashboardPage - Page Object for OrangeHRM dashboard
 */
class DashboardPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.locators = DashboardLocators;
  }

  /**
   * Verify user is on dashboard
   */
  async isDashboardLoaded() {
    await this.page.waitForSelector(this.locators.dashboardHeader);
    return await this.isVisible(this.locators.dashboardHeader);
  }

  /**
   * Get dashboard header text
   */
  async getHeaderText() {
    return await this.getText(this.locators.dashboardHeader);
  }

  /**
   * Navigate to Admin module
   */
  async goToAdmin() {
    await this.page.getByRole('link', { name: 'Admin' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to PIM module
   */
  async goToPIM() {
    await this.page.getByRole('link', { name: 'PIM' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to Leave module
   */
  async goToLeave() {
    await this.page.getByRole('link', { name: 'Leave' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to Recruitment module
   */
  async goToRecruitment() {
    await this.page.getByRole('link', { name: 'Recruitment' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Navigate to My Info module
   */
  async goToMyInfo() {
    await this.page.getByRole('link', { name: 'My Info' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Hover over a nav item to check tooltip / submenu
   * @param {string} navItemText
   */
  async hoverNavItem(navItemText) {
    await this.page.getByRole('link', { name: navItemText }).hover();
  }

  /**
   * Open user dropdown
   */
  async openUserDropdown() {
    await this.click(this.locators.userDropdownTrigger);
  }

  /**
   * Logout from the application
   */
  async logout() {
    await this.openUserDropdown();
    await this.page.getByRole('menuitem', { name: 'Logout' }).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get logged-in username from dropdown
   */
  async getLoggedInUser() {
    return await this.getText(this.locators.userDropdownTrigger);
  }

  /**
   * Get count of side navigation items
   */
  async getSideNavItemCount() {
    return await this.getElementCount(this.locators.sideNavItems);
  }

  /**
   * Get all widget titles on dashboard
   */
  async getWidgetTitles() {
    return await this.getAllTexts('.oxd-text.oxd-text--p.orangehrm-dashboard-widget-name');
  }

  /**
   * Click quick launch button by name
   * @param {string} name
   */
  async clickQuickLaunch(name) {
    await this.page.getByRole('button', { name }).click();
  }

  /**
   * Verify breadcrumb text
   */
  async getBreadcrumbText() {
    return await this.getText(this.locators.breadcrumb);
  }
}

module.exports = DashboardPage;
