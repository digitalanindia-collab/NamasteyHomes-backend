export const COOKIE_NAME = "namastey_admin_token";

export const baseCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  //  prevent CSRF
  sameSite: "lax",
  path: "/",
};
 // 7days
export const loginCookieMaxAge = 7 * 24 * 60 * 60 * 1000;