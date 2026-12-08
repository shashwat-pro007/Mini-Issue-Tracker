const express = require("express");
const {
  createIssueRules,
  updateIssueRules,
  issueIdRule,
  listIssuesRules,
} = require("../validators/issueValidators");
const {
  createIssue,
  getIssues,
  getIssueById,
  updateIssue,
  deleteIssue,
} = require("../controllers/issueController");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Every issue route requires a valid session cookie.
router.use(protect);

router
  .route("/")
  .get(listIssuesRules, validate, getIssues)
  .post(createIssueRules, validate, createIssue);

router
  .route("/:id")
  .all(issueIdRule, validate) // invalid ObjectId -> 400 before touching Mongo
  .get(getIssueById)
  .put(updateIssueRules, validate, updateIssue)
  .delete(deleteIssue);

module.exports = router;
