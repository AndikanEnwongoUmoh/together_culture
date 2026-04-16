const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:               process.env.DB_HOST,
  port:               parseInt(process.env.DB_PORT) || 3306,
  user:               process.env.DB_USER,
  password:           process.env.DB_PASSWORD,
  database:           process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
  timezone:           'Z'
});

// Run a SELECT — returns array of row objects
async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

// Run INSERT / UPDATE / DELETE — returns result metadata (insertId, affectedRows, etc.)
async function run(sql, params = []) {
  const [result] = await pool.execute(sql, params);
  return result;
}

module.exports = { pool, query, run };
