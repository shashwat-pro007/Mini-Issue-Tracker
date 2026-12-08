const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { ApiError } = require("./errorHandler");
const { COOKIE_NAME } = require("../utils/generateToken");
const asyncHandler = require("../utils/asyncHandler");

/**
 * Reads the JWT from the HTTP-only cookie, verifies it, loads the user and
 * attaches it as req.user. Every issue query then scopes by req.user._id.
 */
const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies ? req.cookies[COOKIE_NAME] : null;

  if (!token) {
    throw new ApiError(401, "Not authenticated");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new ApiError(401, "Session expired, please log in again");
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    throw new ApiError(401, "Not authenticated");
  }

  req.user = user;
  next();
});

module.exports = { protect };
