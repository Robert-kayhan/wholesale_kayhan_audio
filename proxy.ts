import { NextRequest, NextResponse } from "next/server";

// Routes that do NOT require login.
const PUBLIC_ROUTES = [
  "/login",
  "/sign-in",
  "/signup",
  "/register",
  "/forgot-password",
  "/request-send-successfully",
  "/term-condtion",
];

// Auth pages a logged-in user should be bounced away from.
const AUTH_ONLY_ROUTES = ["/login", "/sign-in"];

const matchesRoute = (pathname: string, route: string) =>
  pathname === route || pathname.startsWith(`${route}/`);

export function proxy(request: NextRequest) {
  const token = request.cookies.get("loggedIn")?.value;
  const { pathname, search } = request.nextUrl;

  const isPublicRoute = PUBLIC_ROUTES.some((route) =>
    matchesRoute(pathname, route)
  );

  // Not logged in and trying to access a protected route
  if (!token && !isPublicRoute) {
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") {
      loginUrl.searchParams.set("redirect", `${pathname}${search}`);
    }
    return NextResponse.redirect(loginUrl);
  }

  // Logged in and trying to open the login page
  if (token && AUTH_ONLY_ROUTES.some((route) => matchesRoute(pathname, route))) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Skip Next internals, API routes and any static file in /public
  // (anything with a file extension), otherwise logged-out visitors
  // would have CSS/JS/images redirected to /login.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.[\\w]+$).*)"],
};
