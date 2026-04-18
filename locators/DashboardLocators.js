/**
 * Dashboard Page Locators
 * Demonstrates: text locators, role locators, CSS, XPath
 */
const DashboardLocators = {
  // Top navigation by text
  dashboardHeader: '.oxd-topbar-header-breadcrumb h6',

  // By role - navigation items
  adminNav: { role: 'menuitem', name: 'Admin' },
  pimNav: { role: 'menuitem', name: 'PIM' },
  leaveNav: { role: 'menuitem', name: 'Leave' },
  timeNav: { role: 'menuitem', name: 'Time' },
  recruitmentNav: { role: 'menuitem', name: 'Recruitment' },
  myInfoNav: { role: 'menuitem', name: 'My Info' },
  performanceNav: { role: 'menuitem', name: 'Performance' },
  dashboardNav: { role: 'menuitem', name: 'Dashboard' },
  directoryNav: { role: 'menuitem', name: 'Directory' },
  maintenanceNav: { role: 'menuitem', name: 'Maintenance' },
  claimNav: { role: 'menuitem', name: 'Claim' },
  buzzNav: { role: 'menuitem', name: 'Buzz' },

  // Sidebar navigation (CSS)
  sideNavMenu: '.oxd-main-menu',
  sideNavItems: '.oxd-main-menu-item',

  // User profile dropdown (top-right)
  userDropdown: '.oxd-userdropdown',
  userDropdownTrigger: '.oxd-userdropdown-tab',
  userDropdownMenu: '.oxd-userdropdown-link',

  // Logout
  logoutOption: { role: 'menuitem', name: 'Logout' },

  // Dashboard widgets
  dashboardWidgets: '.orangehrm-dashboard-widget',
  timeAtWorkWidget: '.orangehrm-attendance-card',
  quickLaunchWidget: '.orangehrm-quick-launch',

  // Quick launch icons (by text)
  assignLeaveBtn: { role: 'button', name: 'Assign Leave' },
  leaveListBtn: { role: 'button', name: 'Leave List' },
  timesheetsBtn: { role: 'button', name: 'Timesheets' },
  applyLeaveBtn: { role: 'button', name: 'Apply Leave' },
  myLeaveBtn: { role: 'button', name: 'My Leave' },
  myTimesheetBtn: { role: 'button', name: 'My Timesheet' },

  // Breadcrumb
  breadcrumb: '.oxd-topbar-header-breadcrumb',

  // Main content area
  mainContent: '.oxd-layout-context',
};

module.exports = DashboardLocators;
