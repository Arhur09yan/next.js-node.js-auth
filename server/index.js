const express = require("express")
const cors = require("cors")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const rateLimit = require("express-rate-limit")
const helmet = require("helmet")
const { body, validationResult } = require("express-validator")
const { db } = require("./database")
const { initializeDatabase } = require("./init-db")

const app = express()
const PORT = process.env.PORT || 3001
const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production"

initializeDatabase().catch(console.error)

app.use(helmet())
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
)
app.use(express.json())

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 5 requests per windowMs
  message: { error: "Too many authentication attempts, please try again later." },
})

const validateSignup = [
  body("name").trim().isLength({ min: 2 }).withMessage("Name must be at least 2 characters"),
  body("email").isEmail().normalizeEmail().withMessage("Please provide a valid email"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
]

const validateSignin = [
  body("email").isEmail().normalizeEmail().withMessage("Please provide a valid email"),
  body("password").notEmpty().withMessage("Password is required"),
]

const validateProfileUpdate = [
  body("name").optional().trim().isLength({ min: 2 }).withMessage("Name must be at least 2 characters"),
  body("email").optional().isEmail().normalizeEmail().withMessage("Please provide a valid email"),
]

const validatePasswordChange = [
  body("currentPassword").notEmpty().withMessage("Current password is required"),
  body("newPassword").isLength({ min: 6 }).withMessage("New password must be at least 6 characters"),
]

const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" })
}

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"]
  const token = authHeader && authHeader.split(" ")[1]

  if (!token) {
    return res.status(401).json({ error: "Access token required" })
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ error: "Invalid or expired token" })
    }
    req.userId = decoded.userId
    next()
  })
}


app.get("/api/health", async (req, res) => {
  try {
    const userCount = await db.getUserCount()
    res.json({
      status: "OK",
      message: "Server is running",
      database: "Connected",
      users: userCount,
    })
  } catch (error) {
    res.status(500).json({
      status: "ERROR",
      message: "Database connection failed",
      error: error.message,
    })
  }
})

// Sign up
app.post("/api/auth/signup", authLimiter, validateSignup, async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: "Validation failed",
        details: errors.array(),
      })
    }

    const { name, email, password } = req.body

    const saltRounds = 12
    const hashedPassword = await bcrypt.hash(password, saltRounds)

    const user = await db.createUser({
      name: name.trim(),
      email: email.toLowerCase(),
      password: hashedPassword,
    })

    const token = generateToken(user.id)

    res.status(201).json({
      message: "User created successfully",
      user,
      token,
    })
  } catch (error) {
    console.error("Signup error:", error)

    if (error.message === "User with this email already exists") {
      return res.status(409).json({ error: error.message })
    }

    res.status(500).json({ error: "Internal server error" })
  }
})

app.post("/api/auth/signin", authLimiter, validateSignin, async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: "Validation failed",
        details: errors.array(),
      })
    }

    const { email, password } = req.body

    const user = await db.getUserWithPassword(email.toLowerCase())
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    const token = generateToken(user.id)

    const { password: _, ...userWithoutPassword } = user

    res.json({
      message: "Sign in successful",
      user: userWithoutPassword,
      token,
    })
  } catch (error) {
    console.error("Signin error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.get("/api/auth/me", authenticateToken, async (req, res) => {
  try {
    const user = await db.findUserById(req.userId)

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    res.json({ user })
  } catch (error) {
    console.error("Get profile error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

app.put("/api/auth/profile", authenticateToken, validateProfileUpdate, async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: "Validation failed",
        details: errors.array(),
      })
    }

    const { name, email } = req.body

    const updatedUser = await db.updateUser(req.userId, { name, email })

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" })
    }

    res.json({
      message: "Profile updated successfully",
      user: updatedUser,
    })
  } catch (error) {
    console.error("Update profile error:", error)

    if (error.message === "Email already in use") {
      return res.status(409).json({ error: error.message })
    }

    res.status(500).json({ error: "Internal server error" })
  }
})

app.put("/api/auth/password", authenticateToken, validatePasswordChange, async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: "Validation failed",
        details: errors.array(),
      })
    }

    const { currentPassword, newPassword } = req.body

    const user = await db.findUserById(req.userId)
    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    const userWithPassword = await db.getUserWithPassword(user.email)

    const isValidPassword = await bcrypt.compare(currentPassword, userWithPassword.password)
    if (!isValidPassword) {
      return res.status(401).json({ error: "Current password is incorrect" })
    }

    // Hash new password
    const saltRounds = 12
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds)

    // Update password in database
    await db.updatePassword(req.userId, hashedNewPassword)

    res.json({ message: "Password changed successfully" })
  } catch (error) {
    console.error("Change password error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Get all users (admin endpoint)
app.get("/api/users", authenticateToken, async (req, res) => {
  try {
    const users = await db.getAllUsers()
    res.json({ users })
  } catch (error) {
    console.error("Get users error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Delete user account
app.delete("/api/auth/account", authenticateToken, async (req, res) => {
  try {
    const deletedUser = await db.deleteUser(req.userId)

    if (!deletedUser) {
      return res.status(404).json({ error: "User not found" })
    }

    res.json({ message: "Account deleted successfully" })
  } catch (error) {
    console.error("Delete account error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: "Something went wrong!" })
})

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ error: "Route not found" })
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on port ${PORT}`)
  console.log(`📍 Health check: http://localhost:${PORT}/api/health`)
  console.log(`🔐 Auth endpoints available at /api/auth/*`)
})

module.exports = app
