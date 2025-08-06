// In-memory user storage (replace with database in production)
interface User {
  id: string
  name: string
  email: string
  password: string
  createdAt: string
}

const users: User[] = []

export async function createUser({ name, email, password }: { name: string; email: string; password: string }) {
  // Check if user already exists
  const existingUser = users.find((user) => user.email === email)
  if (existingUser) {
    throw new Error("User with this email already exists")
  }

  // In production, hash the password with bcrypt
  const hashedPassword = await hashPassword(password)

  const user: User = {
    id: generateId(),
    name,
    email,
    password: hashedPassword,
    createdAt: new Date().toISOString(),
  }

  users.push(user)

  // Return user without password
  const { password: _, ...userWithoutPassword } = user
  return userWithoutPassword
}

export async function verifyUser(email: string, password: string) {
  const user = users.find((u) => u.email === email)

  if (!user) {
    throw new Error("Invalid credentials")
  }

  const isValid = await verifyPassword(password, user.password)

  if (!isValid) {
    throw new Error("Invalid credentials")
  }

  // Return user without password
  const { password: _, ...userWithoutPassword } = user
  return userWithoutPassword
}

export async function getUserById(id: string) {
  const user = users.find((u) => u.id === id)

  if (!user) {
    return null
  }

  // Return user without password
  const { password: _, ...userWithoutPassword } = user
  return userWithoutPassword
}

// Simple password hashing (use bcrypt in production)
async function hashPassword(password: string): Promise<string> {
  // This is a simple hash for demo purposes
  // In production, use bcrypt or similar
  return Buffer.from(password).toString("base64")
}

async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  const hash = Buffer.from(password).toString("base64")
  return hash === hashedPassword
}

function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36)
}
