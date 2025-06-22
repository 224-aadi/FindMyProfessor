"use client"

import { useAuth } from "@/hooks/useAuth"

export default function AuthDebug() {
  const { user, loading, isAuthenticated } = useAuth()

  return (
    <div className="fixed bottom-4 right-4 bg-black text-white p-4 rounded-lg text-xs max-w-xs z-50">
      <div className="font-bold mb-2">Auth Debug:</div>
      <div>Loading: {loading ? "✅" : "❌"}</div>
      <div>Authenticated: {isAuthenticated ? "✅" : "❌"}</div>
      <div>User: {user ? user.email : "None"}</div>
      <div>UID: {user?.uid || "None"}</div>
    </div>
  )
} 