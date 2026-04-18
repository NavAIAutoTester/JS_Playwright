const BasePage = require('./BasePage');
const LoginLocators = require('../locators/LoginLocators');

/**
 * LoginPage - Page Object for the OrangeHRM login page
 * URL: https://opensource-demo.orangehrmlive.com/web/index.php/auth/login
 */
class LoginPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.locators = LoginLocators;
  }

  /**
   * Navigate directly to login page
   */
  async goto() {
    await this.page.goto('/web/index.php/auth/login');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Login with given credentials
   * @param {string} username
   * @param {string} password
   */
  async login(username, password) {
    await this.fill(this.locators.usernameInput, username);
    await this.fill(this.locators.passwordInput, password);
    await this.page.locator(this.locators.loginButton).click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Login with default Admin credentials from environment
   */
  async loginAsAdmin() {
    const username = process.env.USERNAME || 'Admin';
    const password = process.env.PASSWORD || 'admin123';
    await this.login(username, password);
  }

  /**
   * Get error message text after invalid login
   */
  async getErrorMessage() {
    await this.page.waitForSelector(this.locators.errorMessage);
    return await this.getText(this.locators.errorMessage);
  }

  /**
   * Check if error alert is displayed
   */
  async isErrorDisplayed() {
    return await this.isVisible(this.locators.alertBox);
  }

  /**
   * Get placeholder text for username field
   */
  async getUsernamePlaceholder() {
    return await this.page.locator(this.locators.usernameInput).getAttribute('placeholder');
  }

  /**
   * Get placeholder text for password field
   */
  async getPasswordPlaceholder() {
    return await this.page.locator(this.locators.passwordInput).getAttribute('placeholder');
  }

  /**
   * Click forgot password link
   */
  async clickForgotPassword() {
    await this.click(this.locators.forgotPasswordLink);
  }

  /**
   * Check if login page logo is visible
   */
  async isLogoVisible() {
    return await this.isVisible(this.locators.logo);
  }

  /**
   * Check if user is on login page
   */
  async isOnLoginPage() {
    return this.page.url().includes('/auth/login');
  }

  /**
   * Clear username and password fields
   */
  async clearCredentials() {
    await this.page.locator(this.locators.usernameInput).clear();
    await this.page.locator(this.locators.passwordInput).clear();
  }

  /**
   * Get footer text
   */
  async getFooterText() {
    return await this.getText(this.locators.footer);
  }

  /**
   * Login using keyboard only (Tab + Enter)
   */
  async loginWithKeyboard(username, password) {
    await this.page.locator(this.locators.usernameInput).focus();
    await this.page.keyboard.type(username);
    await this.page.keyboard.press('Tab');
    await this.page.keyboard.type(password);
    await this.page.keyboard.press('Enter');
    await this.page.waitForLoadState('networkidle');
  }
}

module.exports = LoginPage;
