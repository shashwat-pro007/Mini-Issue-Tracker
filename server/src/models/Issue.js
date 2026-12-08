const mongoose = require("mongoose");

const PRIORITIES = ["Low", "Medium", "High"];
const STATUSES = ["Open", "In Progress", "Resolved"];

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [100, "Title must be at most 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [1000, "Description must be at most 1000 characters"],
    },
    priority: {
      type: String,
      enum: {
        values: PRIORITIES,
        message: "Priority must be Low, Medium or High",
      },
      default: "Medium",
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: "Status must be Open, In Progress or Resolved",
      },
      default: "Open",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

// Every list request filters by owner and sorts by newest first.
issueSchema.index({ createdBy: 1, createdAt: -1 });

module.exports = mongoose.model("Issue", issueSchema);
module.exports.PRIORITIES = PRIORITIES;
module.exports.STATUSES = STATUSES;
