/**
 * Admin Page Locators
 * Demonstrates: table operations, filters, role-based selectors
 */
const AdminLocators = {
  // Page header
  pageTitle: '.oxd-topbar-header-breadcrumb h6',

  // User Management menu
  userMgmtMenu: { role: 'menuitem', name: 'User Management' },
  usersSubMenu: { role: 'menuitem', name: 'Users' },

  // Add User button
  addUserBtn: { role: 'button', name: 'Add' },

  // Search / Filter fields
  usernameSearchInput: 'input.oxd-input',
  userRoleDropdown: '.oxd-grid-item:nth-child(2) .oxd-select-wrapper',
  statusDropdown: '.oxd-grid-item:nth-child(4) .oxd-select-wrapper',
  employeeNameInput: '[placeholder="Type for hints..."]',
  searchBtn: { role: 'button', name: 'Search' },
  resetBtn: { role: 'button', name: 'Reset' },

  // Table rows
  tableRows: '.oxd-table-body .oxd-table-row',
  tableCell: '.oxd-table-cell',
  editIconBtn: '.oxd-icon-button.oxd-table-cell-action-space:nth-child(1)',
  deleteIconBtn: '.oxd-icon-button.oxd-table-cell-action-space:nth-child(2)',

  // Add / Edit User form
  userRoleSelect: '.oxd-grid-item:nth-child(1) .oxd-select-wrapper',
  employeeNameField: '.oxd-grid-item:nth-child(2) [placeholder="Type for hints..."]',
  statusSelect: '.oxd-grid-item:nth-child(3) .oxd-select-wrapper',
  usernameField: '.oxd-grid-item:nth-child(4) input',
  passwordField: 'input[placeholder="Password"]',
  confirmPasswordField: 'input[placeholder="Confirm Password"]',
  saveBtn: { role: 'button', name: 'Save' },
  cancelBtn: { role: 'button', name: 'Cancel' },

  // Delete confirmation modal
  deleteConfirmModal: '.orangehrm-dialog-modal',
  deleteConfirmBtn: { role: 'button', name: 'Yes, Delete' },
  deleteCancelBtn: { role: 'button', name: 'No, Cancel' },

  // Success toast
  successToast: '.oxd-toast-content',
  toastMessage: '.oxd-toast-content-text',

  // Job Title sub-menu
  jobMenu: { role: 'menuitem', name: 'Job' },
  jobTitlesSubMenu: { role: 'menuitem', name: 'Job Titles' },

  // Job Titles table
  jobTitleRows: '.oxd-table-body .oxd-table-row',
};

module.exports = AdminLocators;
