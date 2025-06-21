import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  // Define public paths that don't require authentication
  const isPublicPath =
    path === "/" || path.startsWith("/auth/") || path.startsWith("/_next/") || path.startsWith("/api/")

  // Get the session token from cookies
  const token = request.cookies.get("session")?.value

  // If the path requires authentication and there's no token, redirect to sign in
  if (!isPublicPath && !token) {
    return NextResponse.redirect(new URL("/auth/signin", request.url))
  }

  // If the user is already logged in and trying to access auth pages, redirect to dashboard
  if (token && (path === "/auth/signin" || path === "/auth/signup")) {
    return NextResponse.redirect(new URL("/dashboard", request.url))
  }

  return NextResponse.next()
}

// Configure the middleware to run on specific paths
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!_next/static|_next/image|favicon.ico|public).*)",
  ],
}
