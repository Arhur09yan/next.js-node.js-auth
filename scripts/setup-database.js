// Database setup script (example for PostgreSQL)
import pg from "pg"
const { Pool } = pg

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || "postgresql://localhost:5432/auth_db",
})

async function setupDatabase() {
  console.log("🗄️ Setting up database...")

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
      );
    `)

    // Create index on email for faster lookups
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    `)

    console.log("✅ Database setup completed!")
    console.log("📋 Created tables: users")
    console.log("📋 Created indexes: idx_users_email")
  } catch (error) {
    console.error("❌ Database setup failed:", error.message)
  } finally {
    await pool.end()
  }
}

setupDatabase()
