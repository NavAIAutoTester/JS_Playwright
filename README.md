# ⚡ Playwright JavaScript Automation Framework

**Author:** navaneeth  
**Version:** 1.0.0  
**License:** MIT  
**App Under Test:** [OrangeHRM Demo](https://opensource-demo.orangehrmlive.com)

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Install Playwright browsers
npx playwright install

# 3. Run all tests
npm test

# 4. Run smoke tests only
npm run test:smoke

# 5. Open Playwright UI mode
npm run test:ui
```

---

## 📁 Project Structure

```
Playwright_JavaScript/
├── playwright.config.js    ← Global config (browsers, reporters, timeouts)
├── package.json            ← npm scripts and dependencies
├── .env                    ← Environment variables
├── locators/               ← Element selectors per page
├── pages/                  ← Page Object Model classes
├── tests/                  ← Test specification files (17 files, 98 tests)
├── fixtures/               ← Custom Playwright fixtures
├── utils/                  ← Helpers and DB utilities (MSSQL)
├── test-data/              ← JSON test data files
├── screenshots/            ← Auto-saved screenshots
├── videos/                 ← Recorded test videos
├── allure-results/         ← Raw Allure output
├── allure-report/          ← Built Allure HTML report
└── docs/                   ← Scenarios CSV, MD, HTML documentation
```

---

## 🧪 Test Suites (98 Tests)

| File | Coverage |
|------|----------|
| `login.spec.js` | Login, logout, keyboard navigation |
| `locatorStrategies.spec.js` | All 14 locator types (CSS, XPath, Role, Text, etc.) |
| `windowsAndTabs.spec.js` | Multi-tab, popup, context isolation |
| `alerts.spec.js` | Alert/Confirm/Prompt/Modal handling |
| `waits.spec.js` | All wait strategies + auto-wait |
| `actions.spec.js` | Hover, drag, file upload, mouse coordinates |
| `javaScriptExecution.spec.js` | page.evaluate, exposeFunction, addInitScript |
| `screenshotsAndVideo.spec.js` | Full page, element, clip, attach to report |
| `dropdownsAndCheckboxes.spec.js` | Custom dropdown, checkbox, radio, toggle |
| `keyboardAndScroll.spec.js` | Keyboard keys, scroll operations |
| `datePicker.spec.js` | Date input, calendar navigation, range |
| `assertions.spec.js` | All expect() types + soft + poll |
| `annotationsAndTags.spec.js` | skip, fixme, fail, slow, parameterized |
| `pim.spec.js` | PIM module — employee management |
| `admin.spec.js` | Admin module — user management |
| `networkAndAPI.spec.js` | Route intercept, mock, direct API calls |
| `dependencyTests.spec.js` | Serial tests, lifecycle hooks |

---

## 🖥️ CLI Commands

```bash
npm test                     # All tests (headless)
npm run test:headed          # Visible browser
npm run test:chromium        # Chrome only
npm run test:firefox         # Firefox only
npm run test:webkit          # Safari/WebKit only
npm run test:edge            # Edge only
npm run test:all-browsers    # Chromium + Firefox + WebKit
npm run test:smoke           # @smoke tagged only
npm run test:regression      # @regression tagged only
npm run test:login           # Login tests only
npm run test:debug           # Playwright inspector
npm run test:ui              # Playwright UI mode
npm run report:show          # Open HTML report
npm run allure:generate      # Build Allure report
npm run allure:open          # Open Allure report
npm run codegen              # Record new test
```

---

## ⚙️ Configuration

Key settings in `playwright.config.js`:
- **Base URL:** `https://opensource-demo.orangehrmlive.com`
- **Timeout:** 60s per test
- **Retries:** 1 (2 on CI)
- **Workers:** 4 parallel
- **Screenshot:** on failure
- **Video:** retain on failure
- **Trace:** on first retry

---

## 🗄️ MSSQL Integration

Configure DB in `.env`:
```
DB_SERVER=localhost
DB_DATABASE=OrangeHRM_DB
DB_USER=sa
DB_PASSWORD=your_password
```

Use in tests:
```js
const db = require('../utils/dbUtils');
const users = await db.query('SELECT * FROM ohrm_user WHERE user_name = @u', { u: 'Admin' });
await db.close();
```

---

## 📈 Allure Report

> Requires Java 11+ installed

```bash
# Generate and open report
npm run allure:generate && npm run allure:open
```

---

## 📖 Documentation

- `docs/scenarios.csv` — All 98 test cases in spreadsheet format
- `docs/scenarios.md` — Detailed Markdown documentation
- `docs/framework.html` — Interactive HTML documentation (open in browser)
