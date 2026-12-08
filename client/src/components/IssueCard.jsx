const PRIORITY_CLASS = {
  Low: "badge badge-priority-low",
  Medium: "badge badge-priority-medium",
  High: "badge badge-priority-high",
};

const STATUS_CLASS = {
  Open: "badge badge-status-open",
  "In Progress": "badge badge-status-progress",
  Resolved: "badge badge-status-resolved",
};

export default function IssueCard({ issue, onEdit, onDelete }) {
  const created = new Date(issue.createdAt).toLocaleString();

  return (
    <article className="issue-card">
      <div className="issue-card-header">
        <h3 className="issue-title">{issue.title}</h3>
        <div className="issue-badges">
          <span className={STATUS_CLASS[issue.status] || "badge"}>{issue.status}</span>
          <span className={PRIORITY_CLASS[issue.priority] || "badge"}>{issue.priority}</span>
        </div>
      </div>

      <p className="issue-description">{issue.description}</p>

      <div className="issue-card-footer">
        <span className="issue-meta">Created {created}</span>
        <div className="issue-actions">
          <button type="button" className="btn btn-small" onClick={() => onEdit(issue)}>
            Edit
          </button>
          <button
            type="button"
            className="btn btn-small btn-danger"
            onClick={() => onDelete(issue)}
          >
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
