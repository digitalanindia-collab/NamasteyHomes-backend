import { loginAdmin } from "../services/authService.js";
import {
  COOKIE_NAME,
  baseCookieOptions,
  loginCookieMaxAge,
} from "../config/cookie.js";

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await loginAdmin(email, password);

    if (!result) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password" });
    }

    res.cookie(COOKIE_NAME, result.token, {
      ...baseCookieOptions,
      maxAge: loginCookieMaxAge,
    });

    res.json({
      success: true,
      message: "Login successful",
      admin: result.admin,
    });
  } catch (error) {
    next(error);
  }
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, baseCookieOptions);
  res.json({ success: true, message: "Logged out" });
}

// Returns the currently logged-in admin
export function me(req, res) {
  res.json({
    success: true,
    admin: {
      id: req.admin.id,
      name: req.admin.name,
      email: req.admin.email,
      role: req.admin.role,
    },
  });
}
