const { Pool } = require("pg");
require("dotenv").config();

// Create PostgreSQL connection pool with pgAdmin configuration
const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "auth_app_db",
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT || 5432,
  // Alternative: use DATABASE_URL if provided
  // connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.NODE_ENV === "production"
      ? { rejectUnauthorized: false }
      : false,
});

// Test database connection
pool.on("connect", () => {
  console.log("✅ Connected to PostgreSQL database via pgAdmin");
  console.log(`📊 Database: ${process.env.DB_NAME || "auth_app_db"}`);
  console.log(
    `🏠 Host: ${process.env.DB_HOST || "localhost"}:${
      process.env.DB_PORT || 5432
    }`
  );
});

pool.on("error", (err) => {
  console.error("❌ PostgreSQL connection error:", err);
});

// Database helper functions
const db = {
  // Create user
  async createUser({ name, email, password }) {
    const query = `
      INSERT INTO users (name, email, password, created_at)
      VALUES ($1, $2, $3, NOW())
      RETURNING id, name, email, created_at
    `;
    const values = [name, email, password];

    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      if (error.code === "23505") {
        // Unique violation
        throw new Error("User with this email already exists");
      }
      throw error;
    }
  },

  // Find user by email
  async findUserByEmail(email) {
    const query = "SELECT * FROM users WHERE email = $1";
    const result = await pool.query(query, [email]);
    return result.rows[0] || null;
  },

  // Find user by ID
  async findUserById(id) {
    const query = "SELECT id, name, email, created_at FROM users WHERE id = $1";
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  },

  // Update user profile
  async updateUser(id, { name, email }) {
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (name) {
      updates.push(`name = $${paramCount}`);
      values.push(name);
      paramCount++;
    }

    if (email) {
      updates.push(`email = $${paramCount}`);
      values.push(email);
      paramCount++;
    }

    if (updates.length === 0) {
      throw new Error("No fields to update");
    }

    values.push(id);
    const query = `
      UPDATE users 
      SET ${updates.join(", ")}, updated_at = NOW()
      WHERE id = $${paramCount}
      RETURNING id, name, email, created_at
    `;

    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      if (error.code === "23505") {
        throw new Error("Email already in use");
      }
      throw error;
    }
  },

  // Update user password
  async updatePassword(id, hashedPassword) {
    const query = `
      UPDATE users 
      SET password = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id
    `;
    const result = await pool.query(query, [hashedPassword, id]);
    return result.rows[0];
  },

  // Get user with password (for authentication)
  async getUserWithPassword(email) {
    const query = "SELECT * FROM users WHERE email = $1";
    const result = await pool.query(query, [email]);
    return result.rows[0] || null;
  },

  // Get all users (admin function)
  async getAllUsers() {
    const query =
      "SELECT id, name, email, created_at FROM users ORDER BY created_at DESC";
    const result = await pool.query(query);
    return result.rows;
  },

  // Delete user
  async deleteUser(id) {
    const query = "DELETE FROM users WHERE id = $1 RETURNING id";
    const result = await pool.query(query, [id]);
    return result.rows[0];
  },

  // Get user count
  async getUserCount() {
    const query = "SELECT COUNT(*) as count FROM users";
    const result = await pool.query(query);
    return Number.parseInt(result.rows[0].count);
  },

  // Test database connection
  async testConnection() {
    try {
      const result = await pool.query(
        "SELECT NOW() as current_time, version() as version"
      );
      return {
        success: true,
        time: result.rows[0].current_time,
        version: result.rows[0].version,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  },
};

module.exports = { pool, db };
