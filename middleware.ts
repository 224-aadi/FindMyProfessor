import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname

  // Define public paths that don't require authentication
  const isPublicPath =
    path === "/" || 
    path.startsWith("/auth/") || 
    path.startsWith("/_next/") || 
    path.startsWith("/api/") ||
    path.startsWith("/public/")

  // For Firebase Auth, we'll check for the Firebase auth token
  // Firebase automatically handles token management in the browser
  // The middleware will primarily handle redirects based on the path
  
  // If the path requires authentication, let the client-side handle the auth check
  // Firebase Auth will automatically redirect unauthenticated users
  if (!isPublicPath) {
    // For protected routes, we'll let the client handle authentication
    // The useAuth hook will handle redirecting unauthenticated users
    return NextResponse.next()
  }

  // If the user is trying to access auth pages, let them through
  // The client-side will handle redirecting authenticated users
  if (path === "/auth/signin" || path === "/auth/signup") {
    return NextResponse.next()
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
