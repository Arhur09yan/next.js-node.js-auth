import express from "express"
import cors from "cors"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import rateLimit from "express-rate-limit"
import helmet from "helmet"
import { body, validationResult } from "express-validator"

const app = express()
const PORT = process.env.PORT || 3001
const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production"

// In-memory user storage (replace with database in production)
const users = []

// Middleware
app.use(helmet())
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
)
app.use(express.json())

// Rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 10000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: { error: "Too many authentication attempts, please try again later." },
})

// Validation middleware
const validateSignup = [
  body("name").trim().isLength({ min: 2 }).withMessage("Name must be at least 2 characters"),
  body("email").isEmail().normalizeEmail().withMessage("Please provide a valid email"),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
]

const validateSignin = [
  body("email").isEmail().normalizeEmail().withMessage("Please provide a valid email"),
  body("password").notEmpty().withMessage("Password is required"),
]

// Helper function to generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" })
}

// Helper function to find user by email
const findUserByEmail = (email) => {
  return users.find((user) => user.email === email)
}

// Helper function to find user by ID
const findUserById = (id) => {
  return users.find((user) => user.id === id)
}

// Generate unique ID
const generateId = () => {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}

// Auth middleware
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

// Routes

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Server is running" })
})

// Sign up
app.post("/api/auth/signup", authLimiter, validateSignup, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: "Validation failed",
        details: errors.array(),
      })
    }

    const { name, email, password } = req.body

    // Check if user already exists
    const existingUser = findUserByEmail(email)
    if (existingUser) {
      return res.status(409).json({ error: "User with this email already exists" })
    }

    // Hash password
    const saltRounds = 12
    const hashedPassword = await bcrypt.hash(password, saltRounds)

    // Create user
    const user = {
      id: generateId(),
      name: name.trim(),
      email: email.toLowerCase(),
      password: hashedPassword,
      createdAt: new Date().toISOString(),
    }

    users.push(user)

    // Generate token
    const token = generateToken(user.id)

    // Return user data without password
    const { password: _, ...userWithoutPassword } = user

    res.status(201).json({
      message: "User created successfully",
      user: userWithoutPassword,
      token,
    })
  } catch (error) {
    console.error("Signup error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Sign in
app.post("/api/auth/signin", authLimiter, validateSignin, async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: "Validation failed",
        details: errors.array(),
      })
    }

    const { email, password } = req.body

    // Find user
    const user = findUserByEmail(email.toLowerCase())
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    // Generate token
    const token = generateToken(user.id)

    // Return user data without password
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

// Get current user profile
app.get("/api/auth/me", authenticateToken, (req, res) => {
  try {
    const user = findUserById(req.userId)

    if (!user) {
      return res.status(404).json({ error: "User not found" })
    }

    // Return user data without password
    const { password: _, ...userWithoutPassword } = user

    res.json({ user: userWithoutPassword })
  } catch (error) {
    console.error("Get profile error:", error)
    res.status(500).json({ error: "Internal server error" })
  }
})

// Update user profile
app.put(
  "/api/auth/profile",
  authenticateToken,
  [
    body("name").optional().trim().isLength({ min: 2 }).withMessage("Name must be at least 2 characters"),
    body("email").optional().isEmail().normalizeEmail().withMessage("Please provide a valid email"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: "Validation failed",
          details: errors.array(),
        })
      }

      const user = findUserById(req.userId)
      if (!user) {
        return res.status(404).json({ error: "User not found" })
      }

      const { name, email } = req.body

      // Check if email is already taken by another user
      if (email && email !== user.email) {
        const existingUser = findUserByEmail(email)
        if (existingUser) {
          return res.status(409).json({ error: "Email already in use" })
        }
      }

      // Update user data
      if (name) user.name = name.trim()
      if (email) user.email = email.toLowerCase()

      const { password: _, ...userWithoutPassword } = user

      res.json({
        message: "Profile updated successfully",
        user: userWithoutPassword,
      })
    } catch (error) {
      console.error("Update profile error:", error)
      res.status(500).json({ error: "Internal server error" })
    }
  },
)

// Change password
app.put(
  "/api/auth/password",
  authenticateToken,
  [
    body("currentPassword").notEmpty().withMessage("Current password is required"),
    body("newPassword").isLength({ min: 6 }).withMessage("New password must be at least 6 characters"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({
          error: "Validation failed",
          details: errors.array(),
        })
      }

      const { currentPassword, newPassword } = req.body
      const user = findUserById(req.userId)

      if (!user) {
        return res.status(404).json({ error: "User not found" })
      }

      // Verify current password
      const isValidPassword = await bcrypt.compare(currentPassword, user.password)
      if (!isValidPassword) {
        return res.status(401).json({ error: "Current password is incorrect" })
      }

      // Hash new password
      const saltRounds = 12
      const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds)
      user.password = hashedNewPassword

      res.json({ message: "Password changed successfully" })
    } catch (error) {
      console.error("Change password error:", error)
      res.status(500).json({ error: "Internal server error" })
    }
  },
)

// Get all users (admin endpoint - for demo purposes)
app.get("/api/users", authenticateToken, (req, res) => {
  const usersWithoutPasswords = users.map(({ password, ...user }) => user)
  res.json({ users: usersWithoutPasswords })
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
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📍 Health check: http://localhost:${PORT}/api/health`)
  console.log(`🔐 Auth endpoints available at /api/auth/*`)
})

export default app
