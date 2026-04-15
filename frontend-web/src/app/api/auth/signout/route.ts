import { NextResponse } from "next/server";

/**
 * GET /api/auth/signout
 *
 * Clears the httpOnly refresh_token cookie server-side and redirects to /login.
 * Used by the api-client when a token refresh fails — window.location.href
 * cannot delete httpOnly cookies, so we need this server route to do it.
 * Excluded from the middleware matcher (api/* paths are unprotected).
 */
export async function GET(request: Request) {
  const loginUrl = new URL("/login", request.url);
  const response = NextResponse.redirect(loginUrl);
  response.cookies.delete("refresh_token");
  return response;
}
