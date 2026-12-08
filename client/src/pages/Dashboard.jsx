import { useCallback, useEffect, useState } from "react";
import api, { getErrorMessage } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import useDebounce from "../hooks/useDebounce";
import FilterBar from "../components/FilterBar";
import IssueCard from "../components/IssueCard";
import IssueForm from "../components/IssueForm";
import ConfirmModal from "../components/ConfirmModal";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";

export default function Dashboard() {
  const { user } = useAuth();

  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const debouncedSearch = useDebounce(search, 350);

  const [formState, setFormState] = useState(null); // null | { issue }
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  // Fetch whenever the filters change (search is debounced) or data changes.
  useEffect(() => {
    let cancelled = false;

    async function loadIssues() {
      setLoading(true);
      setError("");

      const params = {};
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (status) params.status = status;
      if (priority) params.priority = priority;

      try {
        const { data } = await api.get("/issues", { params });
        if (!cancelled) setIssues(data.data.issues);
      } catch (err) {
        if (!cancelled) setError(getErrorMessage(err, "Could not load your issues"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadIssues();
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, status, priority, reloadKey]);

  function clearFilters() {
    setSearch("");
    setStatus("");
    setPriority("");
  }

  function openCreate() {
    setFormError("");
    setFormState({ issue: null });
  }

  function openEdit(issue) {
    setFormError("");
    setFormState({ issue });
  }

  function closeForm() {
    if (saving) return;
    setFormState(null);
    setFormError("");
  }

  async function handleSubmit(values) {
    setSaving(true);
    setFormError("");

    try {
      if (formState?.issue) {
        await api.put(`/issues/${formState.issue._id}`, values);
      } else {
        await api.post("/issues", values);
      }
      setFormState(null);
      reload();
    } catch (err) {
      setFormError(getErrorMessage(err, "Could not save the issue"));
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;

    setDeleting(true);
    try {
      await api.delete(`/issues/${deleteTarget._id}`);
      setDeleteTarget(null);
      reload();
    } catch (err) {
      setError(getErrorMessage(err, "Could not delete the issue"));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <h1 className="page-title">Your issues</h1>
          <p className="page-subtitle">Signed in as {user?.email}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          New issue
        </button>
      </div>

      <FilterBar
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        priority={priority}
        onPriorityChange={setPriority}
        onClear={clearFilters}
      />

      <ErrorMessage message={error} onRetry={reload} />

      {loading ? (
        <Loader label="Loading issues..." />
      ) : issues.length === 0 ? (
        <div className="empty-state">
          <h2>No issues found</h2>
          <p>
            {search || status || priority
              ? "Try changing or clearing your filters."
              : "Create your first issue to get started."}
          </p>
          {!search && !status && !priority && (
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              Create an issue
            </button>
          )}
        </div>
      ) : (
        <>
          <p className="results-count">
            {issues.length} issue{issues.length === 1 ? "" : "s"}
          </p>
          <div className="issue-list">
            {issues.map((issue) => (
              <IssueCard
                key={issue._id}
                issue={issue}
                onEdit={openEdit}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        </>
      )}

      {formState && (
        <div className="modal-overlay" role="presentation" onClick={closeForm}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="issue-form-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="issue-form-title" className="modal-title">
              {formState.issue ? "Edit issue" : "New issue"}
            </h2>
            <IssueForm
              initialValue={formState.issue}
              onSubmit={handleSubmit}
              onCancel={closeForm}
              submitting={saving}
              serverError={formError}
            />
          </div>
        </div>
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete this issue?"
          message={`"${deleteTarget.title}" will be permanently deleted. This cannot be undone.`}
          confirmLabel="Delete issue"
          busy={deleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
