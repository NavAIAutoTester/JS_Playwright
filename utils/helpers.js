/**
 * Helper Utilities
 * Common reusable functions across all tests
 */
const fs = require('fs');
const path = require('path');

/**
 * Generate a unique string with timestamp
 * @param {string} prefix
 * @returns {string}
 */
function generateUniqueName(prefix = 'Test') {
  return `${prefix}_${Date.now()}`;
}

/**
 * Generate a random email address
 * @param {string} [domain='test.com']
 * @returns {string}
 */
function generateRandomEmail(domain = 'test.com') {
  const random = Math.random().toString(36).substring(2, 10);
  return `user_${random}@${domain}`;
}

/**
 * Generate a random number between min and max (inclusive)
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Format date as YYYY-MM-DD
 * @param {Date} [date=new Date()]
 * @returns {string}
 */
function formatDate(date = new Date()) {
  return date.toISOString().split('T')[0];
}

/**
 * Format date as MM/DD/YYYY (OrangeHRM date picker format)
 * @param {Date} [date=new Date()]
 * @returns {string}
 */
function formatDateUS(date = new Date()) {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${mm}/${dd}/${yyyy}`;
}

/**
 * Get date string N days from today
 * @param {number} days - positive for future, negative for past
 * @returns {string} MM/DD/YYYY
 */
function getDateOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatDateUS(date);
}

/**
 * Pause execution (use sparingly; prefer Playwright auto-waits)
 * @param {number} ms
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Ensure a directory exists; create it if not
 * @param {string} dirPath
 */
function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`[Helper] Created directory: ${dirPath}`);
  }
}

/**
 * Read JSON file and return parsed object
 * @param {string} filePath
 * @returns {Object}
 */
function readJSON(filePath) {
  const fullPath = path.resolve(filePath);
  const content = fs.readFileSync(fullPath, 'utf-8');
  return JSON.parse(content);
}

/**
 * Write data to JSON file
 * @param {string} filePath
 * @param {Object} data
 */
function writeJSON(filePath, data) {
  const fullPath = path.resolve(filePath);
  fs.writeFileSync(fullPath, JSON.stringify(data, null, 2));
}

/**
 * Append a line to a log file
 * @param {string} filePath
 * @param {string} message
 */
function appendLog(filePath, message) {
  const timestamp = new Date().toISOString();
  fs.appendFileSync(filePath, `[${timestamp}] ${message}\n`);
}

/**
 * Retry a function N times before failing
 * @param {Function} fn - async function to retry
 * @param {number} retries
 * @param {number} delay - ms between retries
 * @returns {Promise<any>}
 */
async function retry(fn, retries = 3, delay = 1000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === retries) throw err;
      console.warn(`[Helper] Retry ${attempt}/${retries} after error: ${err.message}`);
      await sleep(delay);
    }
  }
}

/**
 * Deep clone an object (simple version)
 * @param {Object} obj
 * @returns {Object}
 */
function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Capitalize first letter of a string
 * @param {string} str
 * @returns {string}
 */
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Extract number from string like "Records Found: 5"
 * @param {string} text
 * @returns {number}
 */
function extractNumber(text) {
  const match = text.match(/\d+/);
  return match ? parseInt(match[0]) : 0;
}

/**
 * Wait for a condition to be true within a timeout
 * @param {Function} conditionFn - returns boolean
 * @param {number} timeout - ms
 * @param {number} interval - ms
 */
async function waitForCondition(conditionFn, timeout = 10000, interval = 500) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (await conditionFn()) return true;
    await sleep(interval);
  }
  throw new Error(`[Helper] Condition not met within ${timeout}ms`);
}

module.exports = {
  generateUniqueName,
  generateRandomEmail,
  randomInt,
  formatDate,
  formatDateUS,
  getDateOffset,
  sleep,
  ensureDir,
  readJSON,
  writeJSON,
  appendLog,
  retry,
  deepClone,
  capitalize,
  extractNumber,
  waitForCondition,
};
