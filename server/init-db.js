const { pool } = require("./database");

async function initializeDatabase() {
  console.log("🗄️ Initializing PostgreSQL database...");

  try {
    // Create users table

    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create indexes for better performance
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at)
    `);

    console.log("✅ Database tables created successfully");
    console.log("📋 Tables: users");
    console.log("📋 Indexes: idx_users_email, idx_users_created_at");

    // Check if we have any users
    const result = await pool.query("SELECT COUNT(*) as count FROM users");
    const userCount = Number.parseInt(result.rows[0].count);
    console.log(`👥 Current user count: ${userCount}`);
  } catch (error) {
    console.error("❌ Database initialization failed:", error.message);
    throw error;
  }
}

// Run initialization if this file is executed directly
if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log("🎉 Database initialization completed");
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Database initialization failed:", error);
      process.exit(1);
    });
}

module.exports = { initializeDatabase };
