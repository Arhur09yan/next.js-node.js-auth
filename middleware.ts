import { type NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export async function middleware(request: NextRequest) {
  const session = await getSession();
  const isAuthPage =
    request.nextUrl.pathname.startsWith("/signin") ||
    request.nextUrl.pathname.startsWith("/signup");
  const isDashboard = request.nextUrl.pathname.startsWith("/dashboard");
  console.log(session, "sesss");
  // Redirect authenticated users away from auth pages
  if (session && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Redirect unauthenticated users to signin
  // if (!session && isDashboard) {
  //   return NextResponse.redirect(new URL("/signin", request.url));
  // }

  return NextResponse.next();
}

export const config = {
  matcher: ["/signin", "/signup", "/dashboard/:path*"],
};

// import { type NextRequest, NextResponse } from "next/server";
// import { jwtVerify } from "jose"; // Import jwtVerify from jose

// const JWT_SECRET = new TextEncoder().encode(
//   process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production"
// );

// export async function middleware(request: NextRequest) {
//   const token = request.cookies.get("token")?.value; // Get token from cookie

//   const isAuthPage =
//     request.nextUrl.pathname.startsWith("/signin") ||
//     request.nextUrl.pathname.startsWith("/signup");
//   const isDashboard = request.nextUrl.pathname.startsWith("/dashboard");

//   let isAuthenticated = false;
//   if (token) {
//     try {
//       await jwtVerify(token, JWT_SECRET);
//       isAuthenticated = true;
//     } catch (error) {
//       console.error("Token verification failed:", error);
//       // Token is invalid or expired, clear it
//       const response = NextResponse.redirect(new URL("/signin", request.url));
//       response.cookies.delete("token");
//       return response;
//     }
//   }

//   console.log(
//     `Path: ${request.nextUrl.pathname}, IsAuthPage: ${isAuthPage}, IsDashboard: ${isDashboard}, Authenticated: ${isAuthenticated}`
//   );

//   // Redirect authenticated users away from auth pages
//   if (isAuthenticated && isAuthPage) {
//     return NextResponse.redirect(new URL("/dashboard", request.url));
//   }

//   // Redirect unauthenticated users to signin if trying to access dashboard
//   if (!isAuthenticated && isDashboard) {
//     return NextResponse.redirect(new URL("/signin", request.url));
//   }

//   return NextResponse.next();
// }

// export const config = {
//   matcher: ["/signin", "/signup", "/dashboard/:path*"],
// };
