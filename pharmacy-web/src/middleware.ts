import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Function to decode JWT payload without verification (for routing purposes)
// Verification should still happen in API routes for security
function getPayload(token: string) {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch (e) {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;
  
  const isLoginPage = pathname === "/login";
  const isAuthApi = pathname.startsWith("/api/auth");

  // Require auth for everything except login page and auth APIs
  if (!token && !isLoginPage && !isAuthApi) {
    if (pathname.startsWith("/api")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (token) {
    if (isLoginPage) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    const user = getPayload(token);
    const role = user?.role;

    // RBAC Rules
    const isAdminOnly = 
      pathname.startsWith("/users") || 
      pathname.startsWith("/settings") || 
      pathname.startsWith("/reports") || 
      pathname.startsWith("/api/users") || 
      pathname.startsWith("/api/settings") || 
      pathname.startsWith("/api/reports") || 
      pathname.startsWith("/api/backup");
    
    if (isAdminOnly && role !== "ADMIN") {
      if (pathname.startsWith("/api")) {
        return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
      }
      return NextResponse.redirect(new URL("/", request.url));
    }

    const isPharmacistOnly = 
      pathname.startsWith("/inventory") || 
      (pathname.startsWith("/api/medicines") && request.method !== "GET");
    
    if (isPharmacistOnly && role === "CASHIER") {
      if (pathname.startsWith("/api")) {
        return NextResponse.json({ error: "Forbidden: Pharmacist access required" }, { status: 403 });
      }
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Removed 'api' from the ignore list to protect API routes too
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
