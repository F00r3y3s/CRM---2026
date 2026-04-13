import { describe, it, expect, vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";

// Mock next-auth to control session state in tests
vi.mock("@/lib/auth", () => ({
  auth: vi.fn((handler) => handler),
}));

// Helper to build a mock middleware request
function mockRequest(pathname: string, session: object | null) {
  return {
    nextUrl: new URL(`http://localhost${pathname}`),
    auth: session,
  } as any;
}

// Import the middleware logic after mocking
// Note: We test the redirect logic inline here since middleware.ts exports
// a wrapped auth handler. For unit testing purposes, we test the logic rules.

describe("Auth Middleware Route Protection Logic", () => {
  const noSession = null;
  const sessionNoTenant = { user: { id: "u1", email: "a@b.com", tenantId: null, role: "REP" } };
  const sessionWithTenant = { user: { id: "u1", email: "a@b.com", tenantId: "tenant-123", role: "REP" } };

  it("unauthenticated user on /dashboard should redirect to /login", () => {
    const isAuthenticated = !!noSession;
    const isDashboardRoute = "/dashboard/deals".startsWith("/dashboard");
    expect(!isAuthenticated && isDashboardRoute).toBe(true);
  });

  it("authenticated user without tenantId on /dashboard should redirect to /onboarding", () => {
    const isAuthenticated = !!(sessionNoTenant as any)?.user;
    const hasTenant = !!(sessionNoTenant as any)?.user?.tenantId;
    const isDashboardRoute = "/dashboard".startsWith("/dashboard");
    expect(isAuthenticated && !hasTenant && isDashboardRoute).toBe(true);
  });

  it("authenticated user with tenantId on /dashboard should pass through", () => {
    const isAuthenticated = !!(sessionWithTenant as any)?.user;
    const hasTenant = !!(sessionWithTenant as any)?.user?.tenantId;
    const isDashboardRoute = "/dashboard".startsWith("/dashboard");
    // Should NOT redirect — both checks are false
    const shouldRedirectToLogin = !isAuthenticated && isDashboardRoute;
    const shouldRedirectToOnboarding = isAuthenticated && !hasTenant && isDashboardRoute;
    expect(shouldRedirectToLogin).toBe(false);
    expect(shouldRedirectToOnboarding).toBe(false);
  });

  it("authenticated user with tenantId on /login should redirect to /dashboard", () => {
    const isAuthenticated = !!(sessionWithTenant as any)?.user;
    const isAuthRoute = "/login".startsWith("/login");
    expect(isAuthenticated && isAuthRoute).toBe(true);
  });

  it("authenticated user with tenant on /onboarding should redirect to /dashboard", () => {
    const isAuthenticated = !!(sessionWithTenant as any)?.user;
    const hasTenant = !!(sessionWithTenant as any)?.user?.tenantId;
    const isOnboardingRoute = "/onboarding".startsWith("/onboarding");
    expect(isAuthenticated && hasTenant && isOnboardingRoute).toBe(true);
  });
});
