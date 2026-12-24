import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { getHomeForRole, type UserRole } from "@/lib/roles";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session-token";

const PROTECTED_ROUTES: Array<{ prefix: string; role: UserRole }> = [
  { prefix: "/dashboard", role: "FARMER" },
  { prefix: "/admin", role: "ADMIN" },
];

const AUTH_PAGES = new Set(["/login", "/register"]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value ?? "";
  const session = token ? await verifySessionToken(token) : null;

  if (pathname === "/expert/login") {
    if (session) {
      const user = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { role: true, isActive: true, mustChangePassword: true },
      });
      if (user?.isActive && user.mustChangePassword) {
        return NextResponse.redirect(new URL("/change-password", request.url));
      }
      if (user?.isActive && user.role === "EXPERT") {
        return NextResponse.redirect(new URL("/expert", request.url));
      }
    }
    return NextResponse.next();
  }

  if (pathname === "/expert" || pathname.startsWith("/expert/")) {
    const user = session
      ? await prisma.user.findUnique({
          where: { id: session.userId },
          select: { role: true, isActive: true, mustChangePassword: true },
        })
      : null;

    if (!user || !user.isActive) {
      return NextResponse.redirect(new URL("/expert/login", request.url));
    }
    if (user.mustChangePassword) {
      return NextResponse.redirect(new URL("/change-password", request.url));
    }
    if (user.role !== "EXPERT") {
      return NextResponse.redirect(
        new URL(getHomeForRole(user.role), request.url)
      );
    }

    const response = NextResponse.next();
    response.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, private"
    );
    return response;
  }

  if (pathname === "/change-password") {
    const user = session
      ? await prisma.user.findUnique({
          where: { id: session.userId },
          select: {
            role: true,
            isActive: true,
            mustChangePassword: true,
          },
        })
      : null;

    if (!user || !user.isActive) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (!user.mustChangePassword) {
      return NextResponse.redirect(
        new URL(getHomeForRole(user.role), request.url)
      );
    }

    const response = NextResponse.next();
    response.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, private"
    );
    return response;
  }

  // Logged-in users visiting "/" go straight to their own dashboard home.
  if (pathname === "/") {
    if (session) {
      return NextResponse.redirect(
        new URL(getHomeForRole(session.role), request.url)
      );
    }
    return NextResponse.next();
  }

  // Logged-in users visiting /login or /register are redirected to their own home.
  if (AUTH_PAGES.has(pathname)) {
    if (session) {
      return NextResponse.redirect(
        new URL(getHomeForRole(session.role), request.url)
      );
    }
    return NextResponse.next();
  }

  // /admin/login is public, but redirects to /admin if a valid ADMIN session exists.
  if (pathname === "/admin/login") {
    if (session?.role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  // Protected role routes require a valid session matching the route's role.
  const matched = PROTECTED_ROUTES.find(
    (entry) =>
      pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`)
  );

  if (matched) {
    if (!session) {
      const loginPath = matched.role === "ADMIN" ? "/admin/login" : "/login";
      return NextResponse.redirect(new URL(loginPath, request.url));
    }
    if (session.role !== matched.role) {
      return NextResponse.redirect(
        new URL(getHomeForRole(session.role), request.url)
      );
    }

    // Prevent browser back button / caches from showing protected pages after logout.
    const response = NextResponse.next();
    response.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, private"
    );
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/expert/:path*",
    "/change-password",
    "/admin",
    "/admin/:path*",
    "/login",
    "/register",
  ],
};
