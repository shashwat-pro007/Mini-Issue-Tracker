const jwt = require("jsonwebtoken");

const COOKIE_NAME = "token";
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

/**
 * One place for the cookie flags so that setting and clearing always match.
 * - httpOnly: JavaScript cannot read the token (XSS cannot steal it)
 * - secure:   HTTPS only in production
 * - sameSite: "lax" locally, "none" in production so a split
 *             client/server deployment can still send the cookie
 */
function cookieOptions() {
  const isProd = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: SEVEN_DAYS,
    path: "/",
  };
}

function signToken(userId) {
  return jwt.sign({ id: String(userId) }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

function setAuthCookie(res, token) {
  res.cookie(COOKIE_NAME, token, cookieOptions());
}

function clearAuthCookie(res) {
  // clearCookie must receive the same flags (minus maxAge) or the browser
  // keeps the old cookie, which is a classic "logout does not work" bug.
  const { maxAge, ...options } = cookieOptions();
  res.clearCookie(COOKIE_NAME, options);
}

module.exports = { COOKIE_NAME, signToken, setAuthCookie, clearAuthCookie };
