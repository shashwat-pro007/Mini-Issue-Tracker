/**
 * Wraps an async route handler so a rejected promise reaches the central
 * error handler instead of producing an unhandled rejection.
 */
function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
