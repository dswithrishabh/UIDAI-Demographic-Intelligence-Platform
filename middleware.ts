/**
 * Next.js Middleware - Auth protection
 */

import { auth } from "@/auth"

export default auth((req) => {
  // Optional: protect specific routes
  // if (req.nextUrl.pathname.startsWith("/dashboard") && !req.auth) {
  //   return Response.redirect(new URL("/auth/signin?callbackUrl=" + req.nextUrl.pathname, req.nextUrl))
  // }
  return undefined as unknown as Response
})

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.svg|apple-icon.png|auth).*)"],
}
