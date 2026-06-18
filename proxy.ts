// proxy.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// CHANGE: Named export updated from 'middleware' to 'proxy' to match Next.js 16 specs
export function proxy(request: NextRequest) {
  // Capture the incoming request path
  const path = request.nextUrl.pathname;
  
  // Create an intercepting baseline response
  const response = NextResponse.next();

  // 1. Enterprise Security Hardening Headers Injection
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self';"
  );

  // 2. Simulated Operational Telemetry Auth Gating
  if (path.startsWith("/api/products") && ["DELETE", "PUT"].includes(request.method)) {
    console.log(`[PROXY AUDIT LOG]: Secure mutation event triggered on ${path} via method ${request.method}.`);
  }

  return response;
}

// Optimization Config Matrix: Determine which paths route through the proxy engine
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};