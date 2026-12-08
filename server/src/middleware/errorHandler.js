/**
 * Central error handling: routes/controllers throw ApiError (or any error) and
 * this module turns it into the standard response shape:
 *   { success: false, message, errors: [{ field, msg }] }
 */

class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

function errorHandler(err, req, res, next) {
  let statusCode = 500;
  let message = "Something went wrong on the server";
  let errors = [];

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err.name === "ValidationError") {
    // Mongoose schema validation
    statusCode = 400;
    message = "Validation failed";
    errors = Object.values(err.errors).map((item) => ({
      field: item.path,
      msg: item.message,
    }));
  } else if (err.name === "CastError") {
    // Bad ObjectId / wrong type reaching the database
    statusCode = 400;
    message = `Invalid ${err.path}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "Email already registered";
  } else if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Session expired, please log in again";
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Malformed JSON body";
  } else if (err.statusCode) {
    statusCode = err.statusCode;
    message = err.message;
  }

  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({ success: false, message, errors });
}

module.exports = { ApiError, notFound, errorHandler };
