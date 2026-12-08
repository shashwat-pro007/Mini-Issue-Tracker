const User = require("../models/User");
const { ApiError } = require("../middleware/errorHandler");
const { signToken, setAuthCookie, clearAuthCookie } = require("../utils/generateToken");
const asyncHandler = require("../utils/asyncHandler");

function publicUser(user) {
  return { _id: user._id, name: user.name, email: user.email };
}

/**
 * POST /api/auth/register
 * Validated by the route rules; here we only check the email is free.
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, "Email already registered");
  }

  const user = await User.create({ name, email, password });

  const token = signToken(user._id);
  setAuthCookie(res, token);

  return res.status(201).json({
    success: true,
    message: "Account created",
    data: { user: publicUser(user) },
  });
});

/**
 * POST /api/auth/login
 * Unknown email and wrong password deliberately share one message so the API
 * cannot be used to discover which emails have accounts.
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new ApiError(401, "Invalid credentials");
  }

  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid credentials");
  }

  const token = signToken(user._id);
  setAuthCookie(res, token);

  return res.status(200).json({
    success: true,
    message: "Logged in",
    data: { user: publicUser(user) },
  });
});

/**
 * POST /api/auth/logout
 */
const logout = asyncHandler(async (req, res) => {
  clearAuthCookie(res);

  return res.status(200).json({
    success: true,
    message: "Logged out",
    data: {},
  });
});

/**
 * GET /api/auth/me
 * Used by the client on page load to restore the session from the cookie.
 */
const getMe = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    data: { user: publicUser(req.user) },
  });
});

module.exports = { register, login, logout, getMe };
