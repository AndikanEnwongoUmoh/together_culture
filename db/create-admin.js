const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function createAdmin() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'together_culture'
    });

    // Admin credentials
    const email = 'admin@together.com';
    const username = 'admin';
    const password = 'admin123456'; // Change this after first login!

    console.log('Creating admin account...');
    console.log(`Email: ${email}`);
    console.log(`Username: ${username}`);
    console.log(`Password: ${password}`);
    console.log('\n⚠️  Change this password after your first login!\n');

    // Check if admin already exists
    const [existing] = await connection.execute(
      'SELECT id FROM users WHERE email = ? OR username = ?',
      [email, username]
    );

    if (existing.length > 0) {
      console.log('✓ Admin account already exists. Approving it...');
      await connection.execute(
        "UPDATE users SET status = 'approved' WHERE email = ? OR username = ?",
        [email, username]
      );
      console.log('✓ Admin approved successfully!');
      process.exit(0);
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Create admin
    await connection.execute(
      `INSERT INTO users (email, username, password, role, status, created_at)
       VALUES (?, ?, ?, 'administrator', 'approved', NOW())`,
      [email, username, hashed]
    );

    console.log('✓ Admin account created and approved successfully!');
    console.log('\nYou can now log in with:');
    console.log(`  Email: ${email}`);
    console.log(`  Password: ${password}`);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createAdmin();
