/**
 * Login Page Locators
 * Demonstrates multiple locator strategies: id, name, css, xpath, role, placeholder
 */
const LoginLocators = {
  // By placeholder (Playwright recommended)
  usernameInput: '[placeholder="Username"]',
  passwordInput: '[placeholder="Password"]',

  // By CSS class
  loginButton: '.orangehrm-login-button',

  // By role (ARIA role - most accessible)
  loginButtonRole: { role: 'button', name: 'Login' },

  // By CSS selector
  loginForm: '.orangehrm-login-form',

  // By XPath
  usernameXpath: '//input[@name="username"]',
  passwordXpath: '//input[@name="password"]',

  // Logo
  logo: '.orangehrm-login-logo img',

  // Error message
  errorMessage: '.oxd-alert-content-text',
  alertBox: '.oxd-alert',

  // Required field indicators
  requiredIndicators: '.oxd-input-group .oxd-text',

  // Forgot password link
  forgotPasswordLink: '.orangehrm-login-forgot p',

  // Login panel
  loginPanel: '.orangehrm-login-container',

  // Social links
  linkedInLink: '.orangehrm-corporate-branding a[href*="linkedin"]',

  // Footer
  footer: '.orangehrm-copyright-wrapper',
};

module.exports = LoginLocators;
