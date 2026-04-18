/**
 * PIM (Personnel Information Management) Page Locators
 * Demonstrates: form fields, tables, dropdowns, checkboxes
 */
const PIMLocators = {
  // Page header
  pageHeader: '.oxd-topbar-header-breadcrumb h6',

  // Add Employee button
  addEmployeeBtn: { role: 'button', name: 'Add' },

  // Search form fields
  employeeNameInput: '[placeholder="Type for hints..."]',
  employeeIdInput: 'input.oxd-input:nth-child(1)',

  // Status dropdown
  statusDropdown: '.oxd-select-wrapper',
  statusOptions: '.oxd-select-dropdown .oxd-select-option',

  // Sub unit dropdown
  subUnitDropdown: '[data-v-1f99f73b] .oxd-select-wrapper',

  // Search button
  searchBtn: { role: 'button', name: 'Search' },

  // Reset button
  resetBtn: { role: 'button', name: 'Reset' },

  // Employee list table
  employeeTable: '.oxd-table',
  tableHeader: '.oxd-table-header',
  tableRows: '.oxd-table-body .oxd-table-row',
  tableRowCheckbox: '.oxd-checkbox-wrapper input[type="checkbox"]',

  // Select all checkbox
  selectAllCheckbox: '.oxd-table-header .oxd-checkbox-wrapper input',

  // Delete selected button
  deleteSelectedBtn: { role: 'button', name: 'Delete Selected' },

  // Pagination
  paginationInfo: '.oxd-pagination-selector',
  nextPageBtn: { role: 'button', name: 'Next' },
  prevPageBtn: { role: 'button', name: 'Previous' },

  // Add Employee Form
  firstNameInput: '[name="firstName"]',
  middleNameInput: '[name="middleName"]',
  lastNameInput: '[name="lastName"]',
  employeeIdField: '.--name-grouped-field input:last-child',
  createLoginDetailsToggle: '.oxd-switch-input',
  usernameInput: '[placeholder="Username"]',
  passwordInput: '[placeholder="Password"]',
  confirmPasswordInput: '[placeholder="Confirm Password"]',
  saveBtn: { role: 'button', name: 'Save' },

  // Profile photo upload
  profilePhotoUpload: 'input[type="file"]',
  profilePhoto: '.employee-image',

  // Personal Details tab fields
  nicInput: '//label[text()="NIC Number"]/../following-sibling::div//input',
  ssnInput: '//label[text()="SSN Number"]/../following-sibling::div//input',
  dobInput: '.oxd-date-input input',
  nationalityDropdown: '[data-v-1f99f73b] select',

  // Gender radio buttons
  maleRadio: '[value="1"] ~ span',
  femaleRadio: '[value="2"] ~ span',

  // Marital status dropdown
  maritalStatusDropdown: '.orangehrm-left-space .oxd-select-wrapper',
};

module.exports = PIMLocators;
