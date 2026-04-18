/**
 * BasePage - Parent class for all Page Objects
 * Contains reusable methods and common utilities
 */
class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  // ─── Navigation ───────────────────────────────────────────────────────────

  async navigateTo(url) {
    await this.page.goto(url);
  }

  async navigateToBase() {
    await this.page.goto('/');
  }

  async goBack() {
    await this.page.goBack();
  }

  async goForward() {
    await this.page.goForward();
  }

  async reload() {
    await this.page.reload();
  }

  // ─── Element Interactions ─────────────────────────────────────────────────

  async click(selector) {
    await this.page.locator(selector).click();
  }

  async clickByRole(role, name) {
    await this.page.getByRole(role, { name }).click();
  }

  async clickByText(text) {
    await this.page.getByText(text).click();
  }

  async fill(selector, value) {
    await this.page.locator(selector).clear();
    await this.page.locator(selector).fill(value);
  }

  async type(selector, value) {
    await this.page.locator(selector).pressSequentially(value, { delay: 50 });
  }

  async clearAndFill(selector, value) {
    const loc = this.page.locator(selector);
    await loc.clear();
    await loc.fill(value);
  }

  async getText(selector) {
    return await this.page.locator(selector).textContent();
  }

  async getValue(selector) {
    return await this.page.locator(selector).inputValue();
  }

  async isVisible(selector) {
    return await this.page.locator(selector).isVisible();
  }

  async isEnabled(selector) {
    return await this.page.locator(selector).isEnabled();
  }

  async isChecked(selector) {
    return await this.page.locator(selector).isChecked();
  }

  // ─── Dropdowns ────────────────────────────────────────────────────────────

  async selectByValue(selector, value) {
    await this.page.locator(selector).selectOption({ value });
  }

  async selectByLabel(selector, label) {
    await this.page.locator(selector).selectOption({ label });
  }

  async selectByIndex(selector, index) {
    await this.page.locator(selector).selectOption({ index });
  }

  // ─── Waits ────────────────────────────────────────────────────────────────

  async waitForSelector(selector, state = 'visible') {
    await this.page.waitForSelector(selector, { state });
  }

  async waitForText(text) {
    await this.page.waitForFunction(
      (t) => document.body.innerText.includes(t),
      text
    );
  }

  async waitForURL(urlPattern) {
    await this.page.waitForURL(urlPattern);
  }

  async waitForLoadState(state = 'networkidle') {
    await this.page.waitForLoadState(state);
  }

  async waitForTimeout(ms) {
    await this.page.waitForTimeout(ms);
  }

  // ─── Screenshots ──────────────────────────────────────────────────────────

  async takeScreenshot(name) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    await this.page.screenshot({
      path: `screenshots/${name}-${timestamp}.png`,
      fullPage: true,
    });
  }

  async takeElementScreenshot(selector, name) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    await this.page.locator(selector).screenshot({
      path: `screenshots/${name}-element-${timestamp}.png`,
    });
  }

  // ─── JavaScript Execution ─────────────────────────────────────────────────

  async executeScript(script, ...args) {
    return await this.page.evaluate(script, ...args);
  }

  async scrollToElement(selector) {
    await this.page.locator(selector).scrollIntoViewIfNeeded();
  }

  async scrollToTop() {
    await this.page.evaluate(() => window.scrollTo(0, 0));
  }

  async scrollToBottom() {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }

  async scrollByPixels(x, y) {
    await this.page.evaluate(({ x, y }) => window.scrollBy(x, y), { x, y });
  }

  async getPageTitle() {
    return await this.page.title();
  }

  async getCurrentURL() {
    return this.page.url();
  }

  // ─── Keyboard ─────────────────────────────────────────────────────────────

  async pressKey(key) {
    await this.page.keyboard.press(key);
  }

  async pressKeyOnElement(selector, key) {
    await this.page.locator(selector).press(key);
  }

  async typeWithKeyboard(text) {
    await this.page.keyboard.type(text);
  }

  // ─── Mouse ────────────────────────────────────────────────────────────────

  async hover(selector) {
    await this.page.locator(selector).hover();
  }

  async doubleClick(selector) {
    await this.page.locator(selector).dblclick();
  }

  async rightClick(selector) {
    await this.page.locator(selector).click({ button: 'right' });
  }

  async dragAndDrop(sourceSelector, targetSelector) {
    await this.page.locator(sourceSelector).dragTo(this.page.locator(targetSelector));
  }

  // ─── Frames ───────────────────────────────────────────────────────────────

  async switchToFrame(frameSelector) {
    return this.page.frameLocator(frameSelector);
  }

  // ─── Alerts ───────────────────────────────────────────────────────────────

  async acceptAlert() {
    this.page.once('dialog', (dialog) => dialog.accept());
  }

  async dismissAlert() {
    this.page.once('dialog', (dialog) => dialog.dismiss());
  }

  async getAlertText() {
    return new Promise((resolve) => {
      this.page.once('dialog', (dialog) => {
        resolve(dialog.message());
        dialog.accept();
      });
    });
  }

  // ─── Checkbox ─────────────────────────────────────────────────────────────

  async checkCheckbox(selector) {
    await this.page.locator(selector).check();
  }

  async uncheckCheckbox(selector) {
    await this.page.locator(selector).uncheck();
  }

  // ─── Count ────────────────────────────────────────────────────────────────

  async getElementCount(selector) {
    return await this.page.locator(selector).count();
  }

  async getAllTexts(selector) {
    return await this.page.locator(selector).allTextContents();
  }
}

module.exports = BasePage;
