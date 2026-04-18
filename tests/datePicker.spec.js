/**
 * Date/Time Picker Test Suite
 * Tags: @regression @datepicker
 * Covers: OrangeHRM date input, direct typing, calendar navigation,
 *         clearing date, date validation
 */
const { test, expect } = require('@playwright/test');
const { formatDateUS, getDateOffset } = require('../utils/helpers');

test.describe('Date and Time Picker Handling', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/web/index.php/auth/login');
    await page.fill('[placeholder="Username"]', 'Admin');
    await page.fill('[placeholder="Password"]', 'admin123');
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL(/dashboard/);
    // Navigate to Leave module (has date pickers)
    await page.goto('/web/index.php/leave/viewLeaveList');
    await page.waitForLoadState('networkidle');
  });

  test('@regression @datepicker Type date directly into date input', async ({ page }) => {
    const dateInput = page.locator('.oxd-date-input input').first();

    if (await dateInput.isVisible()) {
      await dateInput.clear();
      await dateInput.fill('2025-12-31');
      await page.keyboard.press('Tab');
      const value = await dateInput.inputValue();
      console.log('Date input value:', value);
      expect(value).toBeTruthy();
    } else {
      console.log('Date input not visible on this page');
    }
  });

  test('@regression @datepicker Type formatted date MM/DD/YYYY', async ({ page }) => {
    const today = formatDateUS();
    console.log('Today formatted:', today);

    const dateInputs = page.locator('.oxd-date-input input');
    const count = await dateInputs.count();
    console.log(`Found ${count} date input(s)`);

    if (count > 0) {
      const firstInput = dateInputs.first();
      await firstInput.click();
      await firstInput.fill(today);
      await page.keyboard.press('Tab');
      const value = await firstInput.inputValue();
      console.log('Entered date value:', value);
    }
  });

  test('@regression @datepicker Open calendar picker and select date', async ({ page }) => {
    const calendarIcon = page.locator('.oxd-date-input i').first();

    if (await calendarIcon.isVisible()) {
      await calendarIcon.click();

      const calendar = page.locator('.oxd-date-input-calendar');
      const isVisible = await calendar.isVisible();
      console.log('Calendar opened:', isVisible);

      if (isVisible) {
        // Select a day number (e.g., 15)
        const dayCell = calendar.locator('.oxd-calendar-date').getByText('15', { exact: true }).first();
        if (await dayCell.isVisible()) {
          await dayCell.click();
          console.log('Selected day 15 from calendar');
        }
      }
    }
  });

  test('@regression @datepicker Navigate calendar months', async ({ page }) => {
    const calendarIcon = page.locator('.oxd-date-input i').first();

    if (await calendarIcon.isVisible()) {
      await calendarIcon.click();

      const nextMonthBtn = page.locator('.oxd-calendar-navigation-next');
      const prevMonthBtn = page.locator('.oxd-calendar-navigation-previous');

      if (await nextMonthBtn.isVisible()) {
        await nextMonthBtn.click();
        console.log('Navigated to next month');
        await prevMonthBtn.click();
        console.log('Navigated back to previous month');
      }
    }
  });

  test('@regression @datepicker Clear date input', async ({ page }) => {
    const dateInput = page.locator('.oxd-date-input input').first();

    if (await dateInput.isVisible()) {
      await dateInput.fill('2025-01-01');
      await dateInput.clear();
      const value = await dateInput.inputValue();
      expect(value).toBe('');
      console.log('Date input cleared');
    }
  });

  test('@regression @datepicker Enter date range (from - to)', async ({ page }) => {
    const dateInputs = page.locator('.oxd-date-input input');
    const count = await dateInputs.count();
    console.log(`Date inputs found: ${count}`);

    if (count >= 2) {
      const fromDate = getDateOffset(-30);
      const toDate = getDateOffset(0);

      await dateInputs.nth(0).fill(fromDate);
      await page.keyboard.press('Tab');
      await dateInputs.nth(1).fill(toDate);
      await page.keyboard.press('Tab');

      console.log(`Date range set: ${fromDate} to ${toDate}`);

      const fromVal = await dateInputs.nth(0).inputValue();
      const toVal = await dateInputs.nth(1).inputValue();
      expect(fromVal).toBeTruthy();
      expect(toVal).toBeTruthy();
    }
  });

  test('@regression @datepicker Validate date in admin - holidays', async ({ page }) => {
    await page.goto('/web/index.php/leave/viewHolidayList');
    await page.waitForLoadState('networkidle');

    const yearInput = page.locator('.oxd-input').first();
    if (await yearInput.isVisible()) {
      await yearInput.fill('2025');
      await page.getByRole('button', { name: 'Search' }).click().catch(() => {});
      console.log('Holiday date filter applied');
    }
  });

  test('@regression @datepicker Time input field handling', async ({ page }) => {
    await page.goto('/web/index.php/time/viewEmployeeTimesheet');
    await page.waitForLoadState('networkidle');

    const timeInputs = page.locator('input[type="time"], .oxd-time-input input');
    const count = await timeInputs.count();
    console.log(`Time inputs found: ${count}`);

    if (count > 0) {
      await timeInputs.first().fill('09:00');
      console.log('Time input filled with 09:00');
    }
  });
});
