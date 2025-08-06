"use server"

import { redirect } from "next/navigation"
import { createSession, deleteSession } from "@/lib/session"
import { createUser, verifyUser } from "@/lib/users"

export async function signup(prevState: any, formData: FormData) {
  const name = formData.get("name") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const confirmPassword = formData.get("confirmPassword") as string

  // Validation
  if (!name || !email || !password || !confirmPassword) {
    return { error: "All fields are required" }
  }

  if (password !== confirmPassword) {
    return { error: "Passwords do not match" }
  }

  if (password.length < 6) {
    return { error: "Password must be at least 6 characters" }
  }

  try {
    const user = await createUser({ name, email, password })
    await createSession(user.id)

    // Small delay to show success message
    await new Promise((resolve) => setTimeout(resolve, 1000))

    redirect("/dashboard")
  } catch (error: any) {
    return { error: error.message || "Failed to create account" }
  }
}

export async function signin(prevState: any, formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!email || !password) {
    return { error: "Email and password are required" }
  }

  try {
    const user = await verifyUser(email, password)
    await createSession(user.id)
    redirect("/dashboard")
  } catch (error: any) {
    return { error: error.message || "Invalid credentials" }
  }
}

export async function signout() {
  await deleteSession()
  redirect("/")
}
