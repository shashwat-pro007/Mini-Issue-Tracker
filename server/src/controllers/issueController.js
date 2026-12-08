const Issue = require("../models/Issue");
const { ApiError } = require("../middleware/errorHandler");
const escapeRegex = require("../utils/escapeRegex");
const asyncHandler = require("../utils/asyncHandler");

// Mass-assignment guard: only these fields can ever be written by a client.
const UPDATABLE_FIELDS = ["title", "description", "priority", "status"];

/**
 * POST /api/issues
 * createdBy always comes from the session, never from req.body.
 */
const createIssue = asyncHandler(async (req, res) => {
  const { title, description, priority, status } = req.body;

  const issue = await Issue.create({
    title,
    description,
    ...(priority ? { priority } : {}),
    ...(status ? { status } : {}),
    createdBy: req.user._id,
  });

  return res.status(201).json({
    success: true,
    message: "Issue created",
    data: { issue },
  });
});

/**
 * GET /api/issues?search=&status=&priority=
 * Always scoped to the current user; filters are validated by the route.
 */
const getIssues = asyncHandler(async (req, res) => {
  const { search, status, priority } = req.query;

  const filter = { createdBy: req.user._id };

  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) {
    filter.title = { $regex: escapeRegex(search.trim()), $options: "i" };
  }

  const issues = await Issue.find(filter).sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    data: { issues, count: issues.length },
  });
});

/**
 * GET /api/issues/:id
 * findOne with the owner in the filter -> another user's issue is a 404.
 */
const getIssueById = asyncHandler(async (req, res) => {
  const issue = await Issue.findOne({
    _id: req.params.id,
    createdBy: req.user._id,
  });

  if (!issue) {
    throw new ApiError(404, "Issue not found");
  }

  return res.status(200).json({ success: true, data: { issue } });
});

/**
 * PUT /api/issues/:id
 * Whitelisted fields, owner in the filter, validators run on update.
 */
const updateIssue = asyncHandler(async (req, res) => {
  const updates = {};
  UPDATABLE_FIELDS.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, "No valid fields to update");
  }

  const issue = await Issue.findOneAndUpdate(
    { _id: req.params.id, createdBy: req.user._id },
    updates,
    { new: true, runValidators: true }
  );

  if (!issue) {
    throw new ApiError(404, "Issue not found");
  }

  return res.status(200).json({
    success: true,
    message: "Issue updated",
    data: { issue },
  });
});

/**
 * DELETE /api/issues/:id
 */
const deleteIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.findOneAndDelete({
    _id: req.params.id,
    createdBy: req.user._id,
  });

  if (!issue) {
    throw new ApiError(404, "Issue not found");
  }

  return res.status(200).json({
    success: true,
    message: "Issue deleted",
    data: { id: issue._id },
  });
});

module.exports = {
  createIssue,
  getIssues,
  getIssueById,
  updateIssue,
  deleteIssue,
};
