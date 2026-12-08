import { useState } from "react";

const PRIORITIES = ["Low", "Medium", "High"];
const STATUSES = ["Open", "In Progress", "Resolved"];

/** One form used for both creating and editing an issue. */
export default function IssueForm({
  initialValue,
  onSubmit,
  onCancel,
  submitting = false,
  serverError = "",
}) {
  const isEdit = Boolean(initialValue && initialValue._id);

  const [values, setValues] = useState({
    title: initialValue?.title || "",
    description: initialValue?.description || "",
    priority: initialValue?.priority || "Medium",
    status: initialValue?.status || "Open",
  });
  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
  }

  function validate() {
    const nextErrors = {};
    const title = values.title.trim();
    const description = values.description.trim();

    if (title.length < 3 || title.length > 100) {
      nextErrors.title = "Title must be between 3 and 100 characters";
    }
    if (!description) {
      nextErrors.description = "Description is required";
    } else if (description.length > 1000) {
      nextErrors.description = "Description must be at most 1000 characters";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      priority: values.priority,
      status: values.status,
    });
  }

  return (
    <form className="issue-form" onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert alert-error" role="alert">
          {serverError}
        </div>
      )}

      <div className="field">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          name="title"
          type="text"
          value={values.title}
          onChange={handleChange}
          placeholder="Short summary of the issue"
          maxLength={100}
          disabled={submitting}
        />
        {errors.title && <p className="field-error">{errors.title}</p>}
      </div>

      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows={5}
          value={values.description}
          onChange={handleChange}
          placeholder="What happened, and what did you expect?"
          maxLength={1000}
          disabled={submitting}
        />
        <div className="field-hint">{values.description.length}/1000</div>
        {errors.description && <p className="field-error">{errors.description}</p>}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="priority">Priority</label>
          <select
            id="priority"
            name="priority"
            value={values.priority}
            onChange={handleChange}
            disabled={submitting}
          >
            {PRIORITIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="status">Status</label>
          <select
            id="status"
            name="status"
            value={values.status}
            onChange={handleChange}
            disabled={submitting}
          >
            {STATUSES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onCancel}
          disabled={submitting}
        >
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Saving..." : isEdit ? "Save changes" : "Create issue"}
        </button>
      </div>
    </form>
  );
}
