"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { SignJWT, jwtVerify } from "jose"

// Secret key for JWT signing - in production, use a proper secret from environment variables
const secretKey = new TextEncoder().encode(process.env.JWT_SECRET || "your-secret-key-at-least-32-characters-long")

// Session expiration time
const getExpirationTime = (rememberMe = false) => {
  // 1 hour by default, 30 days if remember me is checked
  return rememberMe ? 60 * 60 * 24 * 30 : 60 * 60
}

// Mock user database - in a real app, this would be your database
const users = [
  {
    id: "1",
    name: "John Doe",
    email: "john@ucdavis.edu",
    password: "password123", // In a real app, this would be hashed
    userType: "student",
  },
  {
    id: "2",
    name: "Jane Smith",
    email: "jane@ucdavis.edu",
    password: "password456", // In a real app, this would be hashed
    userType: "professor",
  },
]

// Types
type SignInParams = {
  email: string
  password: string
  rememberMe?: boolean
}

type SignUpParams = {
  name: string
  email: string
  password: string
  userType: string
}

type AuthResult = {
  success: boolean
  error?: string
}

// Sign in function
export async function signIn({ email, password, rememberMe = false }: SignInParams): Promise<AuthResult> {
  // Find user by email
  const user = users.find((u) => u.email === email)

  // Check if user exists and password matches
  if (!user || user.password !== password) {
    return { success: false, error: "Invalid email or password" }
  }

  // Create session
  await createSession(user.id, rememberMe)

  return { success: true }
}

// Sign up function
export async function signUp({ name, email, password, userType }: SignUpParams): Promise<AuthResult> {
  // Check if email already exists
  if (users.find((u) => u.email === email)) {
    return { success: false, error: "Email already in use" }
  }

  // In a real app, you would create the user in your database
  // For this example, we'll just pretend we did
  const newUserId = String(users.length + 1)

  // Create session
  await createSession(newUserId, true)

  return { success: true }
}

// Sign out function
export async function signOut() {
  const cookieStore = cookies()
  cookieStore.delete("session")
  redirect("/")
}

// Create a session
async function createSession(userId: string, rememberMe: boolean) {
  const expirationTime = getExpirationTime(rememberMe)

  // Create JWT token
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + expirationTime)
    .sign(secretKey)

  // Set cookie
  const cookieStore = cookies()
  cookieStore.set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: expirationTime,
    path: "/",
  })
}

// Get session from cookie
export async function getSession() {
  const cookieStore = cookies()
  const token = cookieStore.get("session")?.value

  if (!token) {
    return null
  }

  try {
    // Verify token
    const verified = await jwtVerify(token, secretKey)
    return verified.payload
  } catch (error) {
    // If token is invalid or expired, delete it
    cookieStore.delete("session")
    return null
  }
}

// Middleware to protect routes
export async function requireAuth() {
  const session = await getSession()

  if (!session) {
    redirect("/auth/signin")
  }

  return session
}
