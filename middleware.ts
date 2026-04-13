import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const session = req.auth;

  const isAuthenticated = !!session?.user;
  const hasTenant = !!session?.user?.tenantId;

  const isAuthRoute = nextUrl.pathname.startsWith("/login") || nextUrl.pathname.startsWith("/register");
  const isDashboardRoute = nextUrl.pathname.startsWith("/dashboard");
  const isOnboardingRoute = nextUrl.pathname.startsWith("/onboarding");

  // Authenticated users on auth pages → send to dashboard
  if (isAuthenticated && isAuthRoute) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  // Unauthenticated users on dashboard/onboarding → send to login
  if (!isAuthenticated && (isDashboardRoute || isOnboardingRoute)) {
    return NextResponse.redirect(new URL("/login", nextUrl));
  }

  // Authenticated users with no tenant on dashboard → send to onboarding
  if (isAuthenticated && !hasTenant && isDashboardRoute) {
    return NextResponse.redirect(new URL("/onboarding", nextUrl));
  }

  // Authenticated users with a tenant trying to re-onboard → send to dashboard
  if (isAuthenticated && hasTenant && isOnboardingRoute) {
    return NextResponse.redirect(new URL("/dashboard", nextUrl));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/login",
    "/register",
    "/onboarding",
  ],
};
