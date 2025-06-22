"use client"

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  User,
  UserCredential,
} from "firebase/auth"
import { auth } from "./firebase"

// Types
export type SignInParams = {
  email: string
  password: string
}

export type SignUpParams = {
  email: string
  password: string
  name: string
  userType: "student" | "professor"
}

export type AuthResult = {
  success: boolean
  error?: string
  user?: User
}

// Sign up with Firebase
export async function signUpWithFirebase({
  email,
  password,
  name,
  userType,
}: SignUpParams): Promise<AuthResult> {
  try {
    const userCredential: UserCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    )

    // Update the user's display name
    await updateProfile(userCredential.user, {
      displayName: name,
    })

    // You can also store additional user data in Firestore here
    // For now, we'll just return the user
    return {
      success: true,
      user: userCredential.user,
    }
  } catch (error: any) {
    let errorMessage = "Failed to create account"
    
    switch (error.code) {
      case "auth/email-already-in-use":
        errorMessage = "Email already in use"
        break
      case "auth/invalid-email":
        errorMessage = "Invalid email address"
        break
      case "auth/weak-password":
        errorMessage = "Password is too weak"
        break
      default:
        errorMessage = error.message || "An error occurred during sign up"
    }

    return {
      success: false,
      error: errorMessage,
    }
  }
}

// Sign in with Firebase
export async function signInWithFirebase({
  email,
  password,
}: SignInParams): Promise<AuthResult> {
  try {
    const userCredential: UserCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    )

    return {
      success: true,
      user: userCredential.user,
    }
  } catch (error: any) {
    let errorMessage = "Failed to sign in"
    
    switch (error.code) {
      case "auth/user-not-found":
        errorMessage = "No account found with this email"
        break
      case "auth/wrong-password":
        errorMessage = "Incorrect password"
        break
      case "auth/invalid-email":
        errorMessage = "Invalid email address"
        break
      case "auth/user-disabled":
        errorMessage = "This account has been disabled"
        break
      default:
        errorMessage = error.message || "An error occurred during sign in"
    }

    return {
      success: false,
      error: errorMessage,
    }
  }
}

// Sign out with Firebase
export async function signOutWithFirebase(): Promise<AuthResult> {
  try {
    await firebaseSignOut(auth)
    return { success: true }
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to sign out",
    }
  }
}

// Get current user
export function getCurrentUser(): User | null {
  return auth.currentUser
}

// Listen to auth state changes
export function onAuthStateChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback)
} 