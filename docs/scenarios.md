# Playwright Automation Framework — Test Scenarios

**Author:** navaneeth  
**Application:** OrangeHRM Demo — https://opensource-demo.orangehrmlive.com  
**Framework:** Playwright with JavaScript (Node.js)  
**Total Automated Scenarios:** 217

---

## Table of Contents

1. [Login Module](#1-login-module)
2. [Locator Strategies](#2-locator-strategies)
3. [Windows and Tabs](#3-windows-and-tabs)
4. [Alert Handling](#4-alert-handling)
5. [Waits and Auto-Waits](#5-waits-and-auto-waits)
6. [Actions (Mouse and Interaction)](#6-actions-mouse-and-interaction)
7. [JavaScript Execution](#7-javascript-execution)
8. [Screenshots and Video](#8-screenshots-and-video)
9. [Dropdowns and Checkboxes](#9-dropdowns-and-checkboxes)
10. [Keyboard and Scroll Operations](#10-keyboard-and-scroll-operations)
11. [Date/Time Picker](#11-datetime-picker)
12. [Assertions](#12-assertions)
13. [Annotations and Tags](#13-annotations-and-tags)
14. [PIM Module](#14-pim-module)
15. [Admin Module](#15-admin-module)
16. [Network and API Interception](#16-network-and-api-interception)
17. [Dependency Tests](#17-dependency-tests)
18. [Storage State, Cookies and LocalStorage](#18-storage-state-cookies-and-localstorage)
19. [Browser Emulation](#19-browser-emulation)
20. [iFrame and Shadow DOM](#20-iframe-and-shadow-dom)
21. [Downloads and File Uploads](#21-downloads-and-file-uploads)
22. [Trace Recording and Debugging](#22-trace-recording-and-debugging)
23. [Accessibility Testing](#23-accessibility-testing)
24. [Custom Matchers and Advanced Assertions](#24-custom-matchers-and-advanced-assertions)
25. [Advanced Playwright Features](#25-advanced-playwright-features)

---

## 1. Login Module

**File:** `tests/login.spec.js`  
**Tags:** `@smoke`, `@regression`, `@login`

| TC# | Test Name | Description | Expected |
|-----|-----------|-------------|----------|
| TC001 | Valid login | Login with `Admin` / `admin123` | Redirect to dashboard |
| TC002 | Logo visible | OrangeHRM logo appears | Logo element visible |
| TC003 | Keyboard login | Tab + Enter keyboard submission | Dashboard loaded |
| TC004 | Username placeholder | Placeholder text verification | Text = "Username" |
| TC005 | Password placeholder | Placeholder text verification | Text = "Password" |
| TC006 | Page title | Title assertion | Contains "OrangeHRM" |
| TC007 | Invalid username | Error message on wrong username | Error displayed |
| TC008 | Invalid password | Error message on wrong password | Error displayed |
| TC009 | Empty credentials | Submit with empty form | Error displayed |
| TC010 | Forgot password | Click link and verify URL | URL change verified |
| TC011 | Logout flow | Logout and redirect | Redirect to login |

---

## 2. Locator Strategies

**File:** `tests/locatorStrategies.spec.js`  
**Tags:** `@regression`, `@locators`  

Demonstrates every Playwright locator strategy:

| Strategy | Method | Example |
|----------|--------|---------|
| CSS Selector | `page.locator('.class')` | `.orangehrm-login-button` |
| XPath | `page.locator('//xpath')` | `//input[@name="username"]` |
| Attribute | `page.locator('[attr=val]')` | `[name="username"]` |
| Placeholder | `page.getByPlaceholder()` | `getByPlaceholder('Username')` |
| Role | `page.getByRole()` | `getByRole('button', {name:'Login'})` |
| Text (exact) | `page.getByText(text)` | `getByText('Forgot your password?')` |
| Text (partial) | `getByText(text, {exact:false})` | `getByText('Forgot', {exact:false})` |
| Label | `page.getByLabel()` | `getByLabel('First Name')` |
| CSS child | `locator('parent > child')` | `.form > div` |
| nth | `locator.nth(n)` | `inputs.nth(0)` |
| Filter | `locator.filter({hasText})` | `.filter({hasText:'Admin'})` |
| Chain | `parent.locator(child)` | `tableBody.locator('.row')` |
| Count | `locator.count()` | `inputs.count()` |
| AllTexts | `locator.allTextContents()` | `navLinks.allTextContents()` |

---

## 3. Windows and Tabs

**File:** `tests/windowsAndTabs.spec.js`  
**Tags:** `@regression`, `@windows`

| TC# | Test Name | Description |
|-----|-----------|-------------|
| TC025 | New tab via JS | `window.open` + `context.waitForEvent('page')` |
| TC026 | Popup window | External link popup handling |
| TC027 | Multiple tabs | Open 3 tabs, verify each URL |
| TC028 | Isolated context | Two separate browser contexts/sessions |
| - | Get all pages | `context.pages()` to list all open pages |

---

## 4. Alert Handling

**File:** `tests/alerts.spec.js`  
**Tags:** `@regression`, `@alerts`

| TC# | Alert Type | Method |
|-----|------------|--------|
| TC029 | JS Alert | `dialog.accept()` + capture message |
| TC030 | Confirm (dismiss) | `dialog.dismiss()` |
| TC031 | Confirm (accept) | `dialog.accept()` |
| TC032 | Prompt (accept) | `dialog.accept('input text')` |
| TC033 | Prompt (dismiss) | `dialog.dismiss()` → returns null |
| TC034 | OrangeHRM modal | Custom modal Cancel button |

---

## 5. Waits and Auto-Waits

**File:** `tests/waits.spec.js`  
**Tags:** `@regression`, `@waits`

| Wait Type | Method | Purpose |
|-----------|--------|---------|
| Auto-wait | Built into `click()`, `fill()`, `expect()` | Playwright default |
| Selector | `waitForSelector(sel, {state})` | Explicit DOM wait |
| URL | `waitForURL(pattern)` | After navigation |
| Load State | `waitForLoadState('networkidle')` | Network is idle |
| Function | `waitForFunction(fn)` | Custom JS condition |
| Response | `waitForResponse(fn)` | Network interception |
| Request | `waitForRequest(fn)` | Outgoing request |
| Timeout | `waitForTimeout(ms)` | Fixed pause (avoid in production) |
| Poll | `expect.poll(fn, opts)` | Retry assertion |

---

## 6. Actions (Mouse and Interaction)

**File:** `tests/actions.spec.js`  
**Tags:** `@regression`, `@actions`

| Action | Method |
|--------|--------|
| Hover | `locator.hover()` |
| Double Click | `locator.dblclick()` |
| Right Click | `locator.click({button:'right'})` |
| Ctrl+Click | `locator.click({modifiers:['Control']})` |
| Focus | `locator.focus()` |
| Drag & Drop | `locator.dragTo(target)` |
| File Upload | `fileInput.setInputFiles(file)` |
| Mouse Down/Up | `page.mouse.down()` / `page.mouse.up()` |
| Mouse Move | `page.mouse.move(x, y, {steps})` |
| Click at coords | `page.mouse.click(x, y)` |

---

## 7. JavaScript Execution

**File:** `tests/javaScriptExecution.spec.js`  
**Tags:** `@regression`, `@js`

| Method | Use Case |
|--------|----------|
| `page.evaluate(fn)` | Run JS in browser context |
| `page.evaluate(fn, arg)` | Pass Node.js values to browser |
| `page.evaluateHandle(fn)` | Get DOM element handle |
| `page.exposeFunction(name, fn)` | Call Node.js from browser |
| `context.addInitScript(fn)` | Inject code before page load |

---

## 8. Screenshots and Video

**File:** `tests/screenshotsAndVideo.spec.js`  
**Tags:** `@regression`, `@screenshots`

| Type | Method | Config |
|------|--------|--------|
| Full page | `page.screenshot({fullPage:true})` | Manual |
| Viewport | `page.screenshot({fullPage:false})` | Manual |
| Element | `locator.screenshot()` | Manual |
| Clip | `page.screenshot({clip:{x,y,w,h}})` | Manual |
| Attach to report | `testInfo.attach(name, {path})` | Report |
| On failure | `screenshot: 'only-on-failure'` | playwright.config.js |
| Video | `video: 'retain-on-failure'` | playwright.config.js |

---

## 9. Dropdowns and Checkboxes

**File:** `tests/dropdownsAndCheckboxes.spec.js`  
**Tags:** `@regression`, `@dropdowns`, `@checkboxes`

| Element | Method |
|---------|--------|
| Custom OxD Dropdown | Click wrapper → `getByRole('option')` |
| Native `<select>` | `locator.selectOption({value\|label\|index})` |
| Checkbox check | `locator.check()` |
| Checkbox uncheck | `locator.uncheck()` |
| isChecked | `locator.isChecked()` / `expect.toBeChecked()` |
| Radio button | `locator.check()` on `input[type=radio]` |
| Toggle switch | Click `.oxd-switch-input` |
| Select all | Check header checkbox |

---

## 10. Keyboard and Scroll Operations

**File:** `tests/keyboardAndScroll.spec.js`  
**Tags:** `@regression`, `@keyboard`, `@scroll`

| Key/Action | Method |
|-----------|--------|
| Tab | `page.keyboard.press('Tab')` |
| Enter | `page.keyboard.press('Enter')` |
| Escape | `page.keyboard.press('Escape')` |
| Ctrl+A | `locator.press('Control+A')` |
| Ctrl+C/V | `locator.press('Control+C')` |
| Arrow keys | `page.keyboard.press('ArrowDown')` |
| F5 (Reload) | `page.keyboard.press('F5')` |
| Type slow | `pressSequentially(text, {delay:100})` |
| Scroll to top | `window.scrollTo(0,0)` |
| Scroll to bottom | `window.scrollTo(0, scrollHeight)` |
| Scroll by px | `window.scrollBy(x, y)` |
| Scroll into view | `locator.scrollIntoViewIfNeeded()` |
| Mouse wheel | `page.mouse.wheel(x, y)` |

---

## 11. Date/Time Picker

**File:** `tests/datePicker.spec.js`  
**Tags:** `@regression`, `@datepicker`

| Scenario | Technique |
|----------|-----------|
| Type date | `dateInput.fill('2025-12-31')` |
| Type US format | `dateInput.fill('MM/DD/YYYY')` |
| Open calendar | Click calendar icon |
| Select day | Click date cell in calendar |
| Navigate months | Click next/prev month buttons |
| Clear date | `dateInput.clear()` |
| Date range | Fill two inputs (from/to) |
| Time input | `input.fill('09:00')` |

---

## 12. Assertions

**File:** `tests/assertions.spec.js`  
**Tags:** `@regression`, `@assertions`

| Assertion | Method |
|-----------|--------|
| Visible/Hidden | `toBeVisible()` / `toBeHidden()` |
| Enabled/Disabled | `toBeEnabled()` / `toBeDisabled()` |
| Checked | `toBeChecked()` / `not.toBeChecked()` |
| Text | `toHaveText()` / `toContainText()` |
| Value | `toHaveValue()` |
| Empty | `toBeEmpty()` |
| URL | `toHaveURL(pattern)` |
| Title | `toHaveTitle(pattern)` |
| Attribute | `toHaveAttribute(name, value)` |
| Class | `toHaveClass(pattern)` |
| Count | `toHaveCount(n)` |
| Soft | `expect.soft(locator, msg)` |
| Poll | `expect.poll(fn, opts)` |
| Numeric | `toBeGreaterThan()` / `toBeCloseTo()` |
| Null | `toBeNull()` / `toBeUndefined()` |

---

## 13. Annotations and Tags

**File:** `tests/annotationsAndTags.spec.js`  
**Tags:** `@smoke`, `@sanity`, `@regression`

| Feature | Usage |
|---------|-------|
| Tags | `@smoke`, `@regression`, `@sanity` in test title |
| Skip | `test.skip(condition, reason)` |
| Fixme | `test.fixme(condition, reason)` |
| Fail | `test.fail()` — expects test to fail |
| Slow | `test.slow()` — triples timeout |
| Annotations | `testInfo.annotations.push({type, description})` |
| Attach | `testInfo.attach(name, {body\|path, contentType})` |
| Serial | `test.describe.serial()` |
| Parameterized | `for..of` loop with `test()` |

---

## 14. PIM Module

**File:** `tests/pim.spec.js`  
**Tags:** `@regression`, `@pim`  
**Fixture:** `authenticatedPIM`

| TC# | Scenario |
|-----|----------|
| TC086 | Navigate to PIM |
| TC087 | Add new employee (fill form + save) |
| TC088 | Search employee by name |
| - | Verify table columns |
| - | Reset search filters |
| - | Select all via checkbox |
| - | Get all employee names |

---

## 15. Admin Module

**File:** `tests/admin.spec.js`  
**Tags:** `@regression`, `@admin`  
**Fixture:** `authenticatedAdmin`

| TC# | Scenario |
|-----|----------|
| TC089 | Navigate to Admin |
| TC090 | Search user by username |
| - | Verify table has rows |
| - | Verify table columns |
| - | Filter by User Role |
| - | Filter by Status |
| - | Navigate to Job Titles |

---

## 16. Network and API Interception

**File:** `tests/networkAndAPI.spec.js`  
**Tags:** `@regression`, `@network`, `@api`

| Feature | Method |
|---------|--------|
| Monitor requests | `page.on('request', fn)` |
| Monitor responses | `page.on('response', fn)` |
| Mock API response | `page.route(url, route.fulfill())` |
| Block requests | `page.route(url, route.abort())` |
| Modify headers | `page.route(url, route.continue({headers}))` |
| Direct API call | `request.get(url)` |
| Wait for response | `page.waitForResponse(fn)` |
| Log timing | `request.timing()` |

---

## 17. Dependency Tests

**File:** `tests/dependencyTests.spec.js`  
**Tags:** `@regression`, `@dependency`

| Feature | Usage |
|---------|-------|
| Serial describe | `test.describe.serial()` |
| Shared state | Module-level variables across serial tests |
| BeforeAll | Setup once per suite |
| AfterAll | Cleanup once per suite |
| BeforeEach | Setup before every test |
| AfterEach | Cleanup + screenshot on failure |

---

## Running Tests

```bash
# Run all tests (headless, all browsers from config)
npm test

# Run in headed mode
npm run test:headed

# Run specific browser
npm run test:chromium
npm run test:firefox
npm run test:webkit
npm run test:edge

# Run by tag
npm run test:smoke       # only @smoke tests
npm run test:regression  # only @regression tests

# Run specific file
npm run test:login

# Open Playwright UI mode
npm run test:ui

# Debug mode
npm run test:debug

# Generate Allure report
npm run allure:generate
npm run allure:open
```

---

## 18. Storage State, Cookies and LocalStorage

**File:** `tests/storageState.spec.js`  
**Tags:** `@regression`, `@storage`  
**Total:** 15 tests (TC099–TC113)

### Auth State Reuse (TC099–TC101)

| TC# | Test Name | Description | Expected |
|-----|-----------|-------------|----------|
| TC099 | Save auth storage state to file | `context.storageState({path})` after login | JSON file created with `cookies` + `origins` |
| TC100 | Load saved storage state — skip login | `browser.newContext({storageState})` bypasses login | Dashboard loads directly without visiting `/login` |
| TC101 | Without storage state redirects to login | Unauthenticated context navigates to dashboard | URL redirected to `/auth/login` |

### Cookie Management (TC102–TC106)

| TC# | Test Name | Description | Expected |
|-----|-----------|-------------|----------|
| TC102 | Read all cookies after login | `context.cookies()` — all session cookies | Cookie array has length > 0 |
| TC103 | Filter cookies by domain | Filter `context.cookies()` list by domain substring | OrangeHRM cookies returned |
| TC104 | Add custom cookie and read it via JS | `context.addCookies([{name, value, domain}])` | `document.cookie` contains injected value |
| TC105 | Clear cookies causes session logout | `context.clearCookies()` then reload | Page redirects to login |
| TC106 | Find a specific cookie by name | Access first cookie's properties | `name`, `value`, `domain` all present |

### LocalStorage and SessionStorage (TC107–TC113)

| TC# | Test Name | Description | Expected |
|-----|-----------|-------------|----------|
| TC107 | Write and read localStorage value | `localStorage.setItem` → `getItem` via `evaluate` | Correct string value returned |
| TC108 | Read all localStorage keys | Iterate all keys via `evaluate` | Object of all key-value pairs |
| TC109 | Remove localStorage key | `localStorage.removeItem` via `evaluate` | `getItem` returns `null` |
| TC110 | Write and read sessionStorage value | `sessionStorage.setItem` → `getItem` | Correct string value returned |
| TC111 | sessionStorage is isolated per tab | Set in tab1 and read from tab2 | tab2 returns `null` |
| TC112 | Clear all localStorage | `localStorage.clear()` via `evaluate` | `localStorage.length === 0` |
| TC113 | Store JSON object in localStorage | `JSON.stringify` object stored and parsed | Original object properties intact |

---

## 19. Browser Emulation

**File:** `tests/emulation.spec.js`  
**Tags:** `@regression`, `@emulation`  
**Total:** 19 tests (TC114–TC132)

### Device Emulation (TC114–TC118)

| TC# | Test Name | Playwright API | Expected |
|-----|-----------|----------------|----------|
| TC114 | Pixel 5 — mobile UA and viewport | `devices['Pixel 5']` | `navigator.userAgent` contains `Android` |
| TC115 | iPhone 13 — iOS UA and touch | `devices['iPhone 13']` + `.tap()` | UA contains `iPhone/Safari`, tap works |
| TC116 | iPad Pro — landscape orientation | Swap width/height in viewport | `width > height` confirmed |
| TC117 | Dynamic viewport resize at runtime | `page.setViewportSize()` mid-test | `window.innerWidth` reflects each resize |
| TC118 | Custom user-agent spoofing | `browser.newContext({userAgent})` | `navigator.userAgent` equals custom string |

### Color Scheme and Media (TC119–TC123)

| TC# | Test Name | Playwright API | Expected |
|-----|-----------|----------------|----------|
| TC119 | Dark mode emulation | `colorScheme: 'dark'` | `matchMedia('dark').matches === true` |
| TC120 | Light mode emulation | `colorScheme: 'light'` | `matchMedia('light').matches === true` |
| TC121 | Reduced motion emulation | `reducedMotion: 'reduce'` | `matchMedia('prefers-reduced-motion').matches` |
| TC122 | Forced colors — High Contrast | `forcedColors: 'active'` | `matchMedia('forced-colors').matches` |
| TC123 | Override media mid-test | `page.emulateMedia({colorScheme})` | Switches dark↔light without page reload |

### Geolocation (TC124–TC125)

| TC# | Test Name | Description | Expected |
|-----|-----------|-------------|----------|
| TC124 | Spoof geolocation — New York USA | `geolocation: {lat: 40.71, lon: -74.00}` | `getCurrentPosition` returns spoofed coords |
| TC125 | Update geolocation at runtime | `context.setGeolocation({lat, lon})` mid-test | New coordinates reflected immediately |

### Permissions (TC126–TC128)

| TC# | Test Name | Description | Expected |
|-----|-----------|-------------|----------|
| TC126 | Grant clipboard permissions | `permissions: ['clipboard-read', 'clipboard-write']` | `navigator.clipboard.readText()` works |
| TC127 | Grant notifications permission | `permissions: ['notifications']` | `Notification.permission` is granted/default |
| TC128 | Clear permissions mid-test | `context.clearPermissions()` | Subsequent geolocation request denied |

### Locale, Timezone, Network (TC129–TC132)

| TC# | Test Name | Description | Expected |
|-----|-----------|-------------|----------|
| TC129 | French locale date formatting | `locale: 'fr-FR'` | `navigator.language === 'fr-FR'` |
| TC130 | Asia/Kolkata timezone emulation | `timezoneId: 'Asia/Kolkata'` | `Intl.DateTimeFormat` resolves IST |
| TC131 | Offline network condition | `context.setOffline(true)` | Navigation throws network error |
| TC132 | Reconnect after offline mode | Toggle offline → online | Page still accessible after reconnect |

---

## 20. iFrame and Shadow DOM

**File:** `tests/iFrameAndShadowDOM.spec.js`  
**Tags:** `@regression`, `@iframe`, `@shadow`  
**Total:** 11 tests (TC133–TC143)

### iFrame Handling (TC133–TC139)

| TC# | Test Name | Playwright API | Expected |
|-----|-----------|----------------|----------|
| TC133 | Inject iframe and interact with elements | `page.frameLocator('#id')` → `.fill()`, `.click()` | Input filled, button click updates DOM |
| TC134 | List all frames on page | `page.frames()` returns Frame array | Array length ≥ 1 with URL and name |
| TC135 | Access main frame and verify URL | `page.mainFrame().url()` | Contains OrangeHRM domain |
| TC136 | Execute JS inside injected iframe | `page.frames().find(...)` + `frame.evaluate()` | textContent read from inside frame |
| TC137 | Target nth iframe with frameLocator | `.first()` and `.nth(1)` on frameLocator | Each frame content independently accessible |
| TC138 | Nested iFrames — double chain | `frameLocator().frameLocator()` | Inner button visible and clickable |
| TC139 | Real-world W3Schools iframe | `frameLocator('#iframeResult')` | iframe body visible and content readable |

### Shadow DOM (TC140–TC143)

| TC# | Test Name | Playwright API | Expected |
|-----|-----------|----------------|----------|
| TC140 | Interact with Shadow DOM element | `locator('host >> #inner')` pierce syntax | Fill input and click inside shadow root |
| TC141 | Read Shadow DOM via evaluate | `host.shadowRoot.getElementById()` | Text content returned from shadow root |
| TC142 | Verify shadow root mode is open | `host.shadowRoot` check via evaluate | Returns `'open'` |
| TC143 | Read CSS custom properties | `getComputedStyle(:root).getPropertyValue()` | OrangeHRM CSS vars readable |

---

## 21. Downloads and File Uploads

**File:** `tests/downloadsAndUploads.spec.js`  
**Tags:** `@regression`, `@downloads`, `@uploads`  
**Total:** 11 tests (TC144–TC154)

### File Downloads (TC144–TC148)

| TC# | Test Name | Playwright API | Expected |
|-----|-----------|----------------|----------|
| TC144 | Download from dynamically created link | `page.waitForEvent('download')` | File saved, CSV content matches |
| TC145 | Download JSON file and parse content | `download.saveAs()` then `JSON.parse` | Parsed JSON matches original object |
| TC146 | Detect failed download gracefully | `download.failure()` on 404 URL | Returns null or error string without crash |
| TC147 | Download file and verify path() | `download.path()` + `download.saveAs()` | Temp path accessible, content correct |
| TC148 | OrangeHRM PIM export employee list | Click export button if present | File downloaded or table still visible |

### File Uploads (TC149–TC154)

| TC# | Test Name | Playwright API | Expected |
|-----|-----------|----------------|----------|
| TC149 | Upload profile photo from buffer | `setInputFiles({name, mimeType, buffer})` | `files.length === 1` |
| TC150 | Upload file from disk path | `setInputFiles(filePath)` | `files[0].name` matches filename |
| TC151 | Upload multiple files simultaneously | `setInputFiles([file1, file2, file3])` | `files.length === 3` |
| TC152 | Clear file input selection | `setInputFiles([])` after selection | `files.length === 0` |
| TC153 | Drag-and-drop via DataTransfer API | `new DataTransfer()` + `DragEvent` dispatch | Drop zone text shows dropped filename |
| TC154 | Upload CSV with correct MIME type | `setInputFiles({mimeType:'text/csv'})` | `files[0].type === 'text/csv'` |

---

## 22. Trace Recording and Debugging

**File:** `tests/traceAndDebugging.spec.js`  
**Tags:** `@regression`, `@trace`, `@debugging`  
**Total:** 13 tests (TC155–TC167)

### Trace Recording (TC155–TC157)

| TC# | Test Name | Playwright API | Expected |
|-----|-----------|----------------|----------|
| TC155 | Manual trace — start/stop | `context.tracing.start()` / `.stop({path})` | `.zip` file created with screenshots+snapshots |
| TC156 | Trace chunks — step snapshots | `tracing.startChunk()` / `.stopChunk({path})` | 3 separate ZIP files per step |
| TC157 | Attach trace to HTML report | `testInfo.attach('trace', {path, contentType})` | Trace attachment visible in report |

### Console and Error Monitoring (TC158–TC162)

| TC# | Test Name | Playwright API | Expected |
|-----|-----------|----------------|----------|
| TC158 | Capture all console messages | `page.on('console', fn)` captures log/warn/info/error | log and warning messages in array |
| TC159 | Capture console errors on load | Filter `msg.type() === 'error'` | Error array populated |
| TC160 | Capture uncaught page errors | `page.on('pageerror', fn)` + intentional `throw` | Error message and stack captured |
| TC161 | Capture request failures | `page.on('requestfailed', fn)` | Failed requests with URL and reason |
| TC162 | Global dialog listener pattern | `page.on('dialog')` registered before trigger | Both alert and confirm captured |

### Debugging and Video (TC163–TC167)

| TC# | Test Name | Playwright API | Expected |
|-----|-----------|----------------|----------|
| TC163 | Slow-motion execution demo | `waitForTimeout` between steps | All steps logged with timestamps |
| TC164 | Write debug artifact to output dir | `testInfo.outputPath()` + `testInfo.attach()` | Artifact written and in report |
| TC165 | Capture performance metrics via CDP | `performance.timing` via `evaluate` | `domContentLoaded` and `loadEvent` > 0 |
| TC166 | Manual video recording via context | `browser.newContext({recordVideo:{dir}})` | WebM file created after context close |
| TC167 | Get video path and attach to report | `page.video().path()` + `testInfo.attach()` | Video path returned and attached |

---

## 23. Accessibility Testing

**File:** `tests/accessibility.spec.js`  
**Tags:** `@regression`, `@a11y`, `@accessibility`  
**Total:** 17 tests (TC168–TC184)

### ARIA Snapshot (TC168–TC170)

| TC# | Test Name | Playwright API | Expected |
|-----|-----------|----------------|----------|
| TC168 | Capture full ARIA accessibility tree | `page.accessibility.snapshot()` | Snapshot not null with role and name |
| TC169 | Snapshot specific element subtree | `page.accessibility.snapshot({root: handle})` | Input element role and name present |
| TC170 | Full tree with interestingOnly=false | `snapshot({interestingOnly: false})` | Node count > 0 in full tree |

### ARIA Roles and Attributes (TC171–TC176)

| TC# | Test Name | Description | Expected |
|-----|-----------|-------------|----------|
| TC171 | Login button role='button' | `getByRole('button')` + tagName check | Element tag is `button` |
| TC172 | Input type attributes for screen readers | `getAttribute('type')` on username/password | `text` and `password` respectively |
| TC173 | All links have accessible names | Check text or aria-label on each link | Inaccessible links count reported |
| TC174 | Images have alt attributes | Check `alt` on all `<img>` elements | Missing alt logged for correction |
| TC175 | Form inputs have labels/placeholders | Check `placeholder` and `aria-label` | Each input has a labelling mechanism |
| TC176 | Verify aria-required on fields | `getAttribute('required')` and `aria-required` | Attributes logged for first 5 inputs |

### Keyboard and Focus (TC177–TC179)

| TC# | Test Name | Description | Expected |
|-----|-----------|-------------|----------|
| TC177 | Tab order — login form sequence | Tab 10 times and record focused elements | Username index < Password index |
| TC178 | All buttons are keyboard-focusable | Check `tabindex !== '-1'` and not disabled | All interactive buttons focusable |
| TC179 | Focus visible on focused elements | `getComputedStyle` for outline / box-shadow | Focus ring detected on focused button |

### Heading, Landmarks, Meta (TC180–TC184)

| TC# | Test Name | Description | Expected |
|-----|-----------|-------------|----------|
| TC180 | Heading hierarchy is logical | Query h1–h6 and check for skipped levels | No skipped heading levels |
| TC181 | Landmark regions exist | Check `main`, `navigation`, `banner` roles | Navigation landmark found |
| TC182 | Page title is descriptive | `page.title()` non-empty | Contains `OrangeHRM` |
| TC183 | HTML lang attribute is set | `document.documentElement.lang` | `lang` length > 0 |
| TC184 | Color contrast — read CSS on key elements | `getComputedStyle` on login button | `color` and `background-color` readable |

---

## 24. Custom Matchers and Advanced Assertions

**File:** `tests/customMatchers.spec.js`  
**Tags:** `@regression`, `@matchers`  
**Total:** 13 tests (TC185–TC197)

### Custom Matchers via expect.extend() (TC185–TC191)

| TC# | Custom Matcher | Type | Description |
|-----|---------------|------|-------------|
| TC185 | `toBeInViewport()` | Locator-based | Checks element bounding box is inside viewport |
| TC186 | `toHaveTextTrimmed(text)` | Locator-based | Compares textContent after `.trim()` |
| TC187 | `toHaveAttributeContaining(attr, val)` | Locator-based | Checks attribute value contains substring |
| TC188 | `toHaveCountGreaterThan(n)` | Locator-based | Asserts locator count > n |
| TC189 | `toBeLoggedIn()` | Page-based | Business rule — URL contains dashboard/pim/admin |
| TC190 | `toBeValidEmail(str)` | Value-based | Regex validates email address format |
| TC191 | `toBeWithinRange(min, max)` | Value-based | Numeric range assertion |

### Advanced Built-in Assertions (TC192–TC197)

| TC# | Test Name | Playwright API | Expected |
|-----|-----------|----------------|----------|
| TC192 | Soft assertions | `expect.configure({soft:true})` | All checked; failures aggregated at end |
| TC193 | expect.poll — dynamic row count | `expect.poll(fn, {timeout, intervals})` | Row count > 0 resolved by polling |
| TC194 | toMatchSnapshot — text regression | `expect(text).toMatchSnapshot('name.txt')` | Text matches baseline on re-run |
| TC195 | toMatchSnapshot — visual regression | `expect(page).toHaveScreenshot()` | Screenshot within 10% pixel difference |
| TC196 | expect.configure — preset instance | `expect.configure({soft:true, timeout:3000})` | Configured instance reused across assertions |
| TC197 | Reusable assertion helper | Custom `assertTableHasData()` function | Table has rows and expected header text |

---

## 25. Advanced Playwright Features

**File:** `tests/advancedPlaywright.spec.js`  
**Tags:** `@regression`, `@advanced`  
**Total:** 20 tests (TC198–TC217)

### Chrome DevTools Protocol (CDP) — Chromium Only (TC198–TC200)

| TC# | Test Name | CDP Command | Expected |
|-----|-----------|-------------|----------|
| TC198 | CDP getVersion via protocol | `Browser.getVersion` | `product` contains `Chrome` |
| TC199 | CDP throttle network to Slow 3G | `Network.emulateNetworkConditions` | Page loads with artificial latency |
| TC200 | CDP collect JS coverage | `Profiler.startPreciseCoverage` | Coverage for > 0 scripts returned |

### Clock / Time Mocking (TC201–TC204)

| TC# | Test Name | Playwright API | Expected |
|-----|-----------|----------------|----------|
| TC201 | Mock system date — clock.install() | `page.clock.install({time: fixedDate})` | `new Date().getFullYear()` returns mocked year |
| TC202 | Advance clock — tick() | `page.clock.tick(5000)` | `Date.now()` difference ≥ 5000ms |
| TC203 | Fast-forward timers — runAllTimers() | `page.clock.runAllTimers()` | 10s `setTimeout` fires instantly |
| TC204 | Set fixed time — setFixedTime() | `page.clock.setFixedTime(date)` | `getFullYear()` returns 2030 |

### Dynamic Injection (TC205–TC208)

| TC# | Test Name | Playwright API | Expected |
|-----|-----------|----------------|----------|
| TC205 | Inject CSS with addStyleTag() | `page.addStyleTag({content})` | Computed style reflects injected CSS |
| TC206 | Inject CSS from URL | `page.addStyleTag({url})` | Google Fonts loaded on page |
| TC207 | Inject inline script | `page.addScriptTag({content})` | Window globals and helper function work |
| TC208 | addInitScript before page load | `context.addInitScript(fn)` | `window.__ENV__` set before any navigation |

### Advanced Mouse and Pointer (TC209–TC212)

| TC# | Test Name | Playwright API | Expected |
|-----|-----------|----------------|----------|
| TC209 | Middle mouse button click | `page.mouse.click(x, y, {button:'middle'})` | Page stays on dashboard |
| TC210 | Shift+Click range selection | `locator.click({modifiers:['Shift']})` | Range of rows selected |
| TC211 | Smooth pointer trajectory | `page.mouse.move(x, y, {steps: 20})` | Trajectory completed without error |
| TC212 | Mouse wheel at element location | `page.mouse.move()` + `page.mouse.wheel()` | `window.scrollY` increases |

### Parallel Execution and Route Control (TC213–TC217)

| TC# | Test Name | Playwright API | Expected |
|-----|-----------|----------------|----------|
| TC213 | Parallel login on 3 pages | `Promise.all([page.goto, page.goto, page.goto])` | All 3 pages on dashboard simultaneously |
| TC214 | Race condition — Promise.race | `Promise.race([page1Nav, page2Nav])` | Winner URL contains OrangeHRM domain |
| TC215 | Modify API response in-flight | `route.fetch()` + `route.fulfill({json})` | Fake user injected into response body |
| TC216 | Simulate slow API response | `page.route()` + 500ms delay | Login completes with artificial delay |
| TC217 | Route whitelist — block non-HTML | `route.abort()` for images/fonts/CSS | Blocked resource count > 0 |

---

## Running the New Test Files

```bash
# Run individual new spec files
npx playwright test tests/storageState.spec.js --project=chromium
npx playwright test tests/emulation.spec.js --project=chromium
npx playwright test tests/iFrameAndShadowDOM.spec.js --project=chromium
npx playwright test tests/downloadsAndUploads.spec.js --project=chromium
npx playwright test tests/traceAndDebugging.spec.js --project=chromium
npx playwright test tests/accessibility.spec.js --project=chromium
npx playwright test tests/customMatchers.spec.js --project=chromium
npx playwright test tests/advancedPlaywright.spec.js --project=chromium

# Run all 25 spec files across all browsers
npm run test:all-browsers

# Run by feature tag
npx playwright test --grep "@storage"
npx playwright test --grep "@emulation"
npx playwright test --grep "@iframe"
npx playwright test --grep "@downloads"
npx playwright test --grep "@trace"
npx playwright test --grep "@a11y"
npx playwright test --grep "@matchers"
npx playwright test --grep "@advanced"
```
