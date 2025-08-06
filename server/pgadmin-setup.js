const { Pool } = require("pg");
require("dotenv").config();

// Configuration for pgAdmin database
const pgAdminConfig = {
  user: process.env.DB_USER || "auth_app_db",
  host: process.env.DB_HOST || "127.0.0.1",
  database: process.env.DB_NAME || "auth_app_db",
  password: process.env.DB_PASSWORD || "auth_app_db",
  port: process.env.DB_PORT || 5432,
};

console.log("🔧 pgAdmin Database Configuration:");
console.log("================================");
console.log(`Host: ${pgAdminConfig.host}`);
console.log(`Port: ${pgAdminConfig.port}`);
console.log(`Database: ${pgAdminConfig.database}`);
console.log(`User: ${pgAdminConfig.user}`);
console.log("================================");

async function testPgAdminConnection() {
  const pool = new Pool(pgAdminConfig);

  try {
    console.log("🔌 Testing connection to pgAdmin database...");

    const client = await pool.connect();
    const result = await client.query("SELECT version()");

    console.log("✅ Connection successful!");
    console.log(`📊 PostgreSQL Version: ${result.rows[0].version}`);

    // Test if users table exists
    const tableCheck = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'users'
      );
    `);

    if (tableCheck.rows[0].exists) {
      console.log("✅ Users table exists");

      // Get user count
      const userCount = await client.query(
        "SELECT COUNT(*) as count FROM users"
      );
      console.log(`👥 Current users in database: ${userCount.rows[0].count}`);
    } else {
      console.log("⚠️ Users table does not exist. Run the setup script.");
    }

    client.release();
  } catch (error) {
    console.error("❌ Connection failed:", error.message);
    console.log("\n💡 Troubleshooting:");
    console.log("1. Make sure PostgreSQL is running");
    console.log("2. Check your database credentials in .env.local");
    console.log("3. Ensure the database 'auth_app_db' exists in pgAdmin");
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  testPgAdminConnection();
}

module.exports = { pgAdminConfig, testPgAdminConnection };
