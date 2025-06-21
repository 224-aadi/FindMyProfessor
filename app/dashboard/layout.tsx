import type { ReactNode } from "react"
import { redirect } from "next/navigation"
import { getSession } from "@/lib/auth"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { GraduationCap, User, LogOut } from "lucide-react"
import { signOut } from "@/lib/auth"

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  // Check if user is authenticated
  const session = await getSession()

  // If not authenticated, redirect to sign in
  if (!session) {
    redirect("/auth/signin")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <GraduationCap className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">FindMyProfessor</h1>
          </Link>
          <nav className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Link href="/profile">
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
              </Link>
              <form action={signOut}>
                <Button variant="ghost" size="icon" type="submit">
                  <LogOut className="h-5 w-5" />
                </Button>
              </form>
            </div>
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main>{children}</main>
    </div>
  )
}
