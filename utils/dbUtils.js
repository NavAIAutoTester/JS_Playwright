const sql = require('mssql');
const config = require('../test-data/testConfig.json');

/**
 * Database Utility - MSSQL Integration
 * Provides methods to connect and query SQL Server databases
 *
 * Prerequisites:
 *   - npm install mssql
 *   - Update DB credentials in test-data/testConfig.json or .env
 *   - Ensure SQL Server allows remote connections
 *
 * Usage:
 *   const db = require('./utils/dbUtils');
 *   const users = await db.query('SELECT * FROM Users');
 *   await db.close();
 */

let pool = null;

const dbConfig = {
  server: process.env.DB_SERVER || config.db.server,
  database: process.env.DB_DATABASE || config.db.database,
  port: parseInt(process.env.DB_PORT) || config.db.port,
  user: process.env.DB_USER || config.db.user,
  password: process.env.DB_PASSWORD || config.db.password,
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true' || config.db.options.encrypt,
    trustServerCertificate: true,
    enableArithAbort: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
  connectionTimeout: 15000,
  requestTimeout: 30000,
};

/**
 * Connect to SQL Server and return connection pool
 * @returns {Promise<sql.ConnectionPool>}
 */
async function connect() {
  if (pool && pool.connected) return pool;
  try {
    pool = await sql.connect(dbConfig);
    console.log('[DB] Connected to SQL Server:', dbConfig.server, '/', dbConfig.database);
    return pool;
  } catch (err) {
    console.error('[DB] Connection failed:', err.message);
    throw err;
  }
}

/**
 * Execute a SELECT query and return all rows
 * @param {string} queryString - SQL query string
 * @param {Object} [params] - Named parameters { name: value }
 * @returns {Promise<sql.IRecordSet<any>>}
 */
async function query(queryString, params = {}) {
  const pool = await connect();
  const request = pool.request();
  for (const [key, value] of Object.entries(params)) {
    request.input(key, value);
  }
  const result = await request.query(queryString);
  return result.recordset;
}

/**
 * Execute a non-SELECT query (INSERT, UPDATE, DELETE)
 * @param {string} queryString
 * @param {Object} [params]
 * @returns {Promise<number>} Rows affected
 */
async function execute(queryString, params = {}) {
  const pool = await connect();
  const request = pool.request();
  for (const [key, value] of Object.entries(params)) {
    request.input(key, value);
  }
  const result = await request.query(queryString);
  return result.rowsAffected[0];
}

/**
 * Execute a stored procedure
 * @param {string} procedureName
 * @param {Object} [params]
 * @returns {Promise<sql.IRecordSet<any>>}
 */
async function executeStoredProcedure(procedureName, params = {}) {
  const pool = await connect();
  const request = pool.request();
  for (const [key, value] of Object.entries(params)) {
    request.input(key, value);
  }
  const result = await request.execute(procedureName);
  return result.recordset;
}

/**
 * Get a single value from a query
 * @param {string} queryString
 * @param {Object} [params]
 * @returns {Promise<any>} First column of first row
 */
async function getScalar(queryString, params = {}) {
  const rows = await query(queryString, params);
  if (rows.length === 0) return null;
  return Object.values(rows[0])[0];
}

/**
 * Check if a record exists
 * @param {string} table
 * @param {string} condition  - e.g., "username = @username"
 * @param {Object} params
 * @returns {Promise<boolean>}
 */
async function exists(table, condition, params = {}) {
  const count = await getScalar(
    `SELECT COUNT(1) as cnt FROM ${table} WHERE ${condition}`,
    params
  );
  return count > 0;
}

/**
 * Close the connection pool
 */
async function close() {
  if (pool) {
    await pool.close();
    pool = null;
    console.log('[DB] Connection pool closed');
  }
}

/**
 * Example: Get employee by ID (OrangeHRM schema sample)
 * @param {string} employeeId
 */
async function getEmployeeById(employeeId) {
  return await query(
    'SELECT emp_firstname, emp_lastname, emp_number FROM hs_hr_employee WHERE emp_number = @empId',
    { empId: employeeId }
  );
}

/**
 * Example: Get user by username (OrangeHRM schema sample)
 * @param {string} username
 */
async function getUserByUsername(username) {
  return await query(
    'SELECT user_name, user_role_id, status FROM ohrm_user WHERE user_name = @username',
    { username }
  );
}

/**
 * Example: Insert test data
 * @param {string} table
 * @param {Object} data - column:value pairs
 */
async function insert(table, data) {
  const columns = Object.keys(data).join(', ');
  const params = Object.keys(data).map((k) => `@${k}`).join(', ');
  const queryStr = `INSERT INTO ${table} (${columns}) VALUES (${params})`;
  return await execute(queryStr, data);
}

/**
 * Run a transaction with multiple queries
 * @param {Function} transactionFn - async function receiving (transaction)
 */
async function runTransaction(transactionFn) {
  const pool = await connect();
  const transaction = new sql.Transaction(pool);
  await transaction.begin();
  try {
    await transactionFn(transaction);
    await transaction.commit();
    console.log('[DB] Transaction committed');
  } catch (err) {
    await transaction.rollback();
    console.error('[DB] Transaction rolled back:', err.message);
    throw err;
  }
}

module.exports = {
  connect,
  query,
  execute,
  executeStoredProcedure,
  getScalar,
  exists,
  close,
  getEmployeeById,
  getUserByUsername,
  insert,
  runTransaction,
  sql,
};
