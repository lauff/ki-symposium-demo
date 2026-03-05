import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const userRole = (req.auth?.user as any)?.role;

  const isVolunteerRoute = nextUrl.pathname.startsWith("/volunteer");
  const isCitizenRoute = nextUrl.pathname.startsWith("/citizen");
  const isAuthRoute = nextUrl.pathname.startsWith("/auth");

  // Redirect authenticated users away from auth pages
  if (isAuthRoute && isLoggedIn) {
    if (userRole === "VOLUNTEER") {
      return NextResponse.redirect(new URL("/volunteer/dashboard", nextUrl));
    }
    return NextResponse.redirect(new URL("/citizen/requests", nextUrl));
  }

  // Protect volunteer routes
  if (isVolunteerRoute) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/auth/login", nextUrl));
    }
    if (userRole !== "VOLUNTEER") {
      return NextResponse.redirect(new URL("/citizen/requests", nextUrl));
    }
  }

  // Protect citizen routes
  if (isCitizenRoute) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/auth/login", nextUrl));
    }
    if (userRole !== "CITIZEN") {
      return NextResponse.redirect(new URL("/volunteer/dashboard", nextUrl));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|uploads).*)"],
};
