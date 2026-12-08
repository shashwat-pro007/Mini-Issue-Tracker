const { body, param, query } = require("express-validator");

const PRIORITIES = ["Low", "Medium", "High"];
const STATUSES = ["Open", "In Progress", "Resolved"];

const titleRule = body("title")
  .trim()
  .notEmpty()
  .withMessage("Title is required")
  .isLength({ min: 3, max: 100 })
  .withMessage("Title must be between 3 and 100 characters");

const descriptionRule = body("description")
  .trim()
  .notEmpty()
  .withMessage("Description is required")
  .isLength({ max: 1000 })
  .withMessage("Description must be at most 1000 characters");

const priorityRule = body("priority")
  .optional({ values: "falsy" })
  .isIn(PRIORITIES)
  .withMessage("Priority must be Low, Medium or High");

const statusRule = body("status")
  .optional({ values: "falsy" })
  .isIn(STATUSES)
  .withMessage("Status must be Open, In Progress or Resolved");

const createIssueRules = [titleRule, descriptionRule, priorityRule, statusRule];

// Same rules, but every field is optional so a PUT can be partial.
const updateIssueRules = [
  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Title cannot be empty")
    .isLength({ min: 3, max: 100 })
    .withMessage("Title must be between 3 and 100 characters"),
  body("description")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Description cannot be empty")
    .isLength({ max: 1000 })
    .withMessage("Description must be at most 1000 characters"),
  priorityRule,
  statusRule,
];

const issueIdRule = [
  param("id").isMongoId().withMessage("Invalid issue id"),
];

const listIssuesRules = [
  query("status")
    .optional({ values: "falsy" })
    .isIn(STATUSES)
    .withMessage("Status must be Open, In Progress or Resolved"),
  query("priority")
    .optional({ values: "falsy" })
    .isIn(PRIORITIES)
    .withMessage("Priority must be Low, Medium or High"),
  query("search")
    .optional({ values: "falsy" })
    .isString()
    .withMessage("Search must be a string")
    .trim()
    .isLength({ max: 100 })
    .withMessage("Search must be at most 100 characters"),
];

module.exports = {
  PRIORITIES,
  STATUSES,
  createIssueRules,
  updateIssueRules,
  issueIdRule,
  listIssuesRules,
};
