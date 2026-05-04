import { NextResponse } from "next/server";
import type { NextRequest } from "next/request";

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

  if (!token && !isLoginPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (token) {
    if (isLoginPage) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    const user = getPayload(token);
    const role = user?.role;

    // RBAC Rules
    const adminOnlyPaths = ["/users", "/settings", "/reports"];
    const pharmacistPaths = ["/", "/pos", "/inventory", "/refunds"];
    const cashierPaths = ["/", "/pos", "/refunds"];

    if (adminOnlyPaths.some(path => pathname.startsWith(path)) && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", request.url));
    }

    if (role === "CASHIER" && pathname.startsWith("/inventory")) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
