const { pool } = require("./database")

async function resetDatabase() {
  console.log("🗑️ Resetting PostgreSQL database...")

  try {
    // Drop existing tables
    await pool.query("DROP TABLE IF EXISTS users CASCADE")
    console.log("🗑️ Dropped existing tables")

    // Recreate tables
    await pool.query(`
      CREATE TABLE users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Create indexes
    await pool.query("CREATE INDEX idx_users_email ON users(email)")
    await pool.query("CREATE INDEX idx_users_created_at ON users(created_at)")

    console.log("✅ Database reset completed")
    console.log("📋 Tables recreated: users")
    console.log("📋 Indexes recreated: idx_users_email, idx_users_created_at")
  } catch (error) {
    console.error("❌ Database reset failed:", error.message)
    throw error
  } finally {
    await pool.end()
  }
}

// Run reset if this file is executed directly
if (require.main === module) {
  resetDatabase()
    .then(() => {
      console.log("🎉 Database reset completed")
      process.exit(0)
    })
    .catch((error) => {
      console.error("💥 Database reset failed:", error)
      process.exit(1)
    })
}

module.exports = { resetDatabase }
