const { validationResult } = require("express-validator");

/**
 * Runs after the express-validator rule chains and turns any failure into a
 * 400 with per-field errors instead of letting bad input reach the controller.
 */
function validate(req, res, next) {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array().map((error) => ({
    field: error.path || error.param,
    msg: error.msg,
  }));

  return res.status(400).json({
    success: false,
    message: "Validation failed",
    errors,
  });
}

module.exports = validate;
