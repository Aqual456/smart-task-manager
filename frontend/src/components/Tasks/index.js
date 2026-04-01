// ─────────────────────────────────────────────────────────────
// TaskCard.js  — single task row
// ─────────────────────────────────────────────────────────────
import React from 'react';

const PRIORITY_STYLES = {
  high:   { label: 'High',   className: 'badge badge-high' },
  medium: { label: 'Medium', className: 'badge badge-medium' },
  low:    { label: 'Low',    className: 'badge badge-low' },
};

export function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const pm = PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.medium;

  const formattedDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
      })
    : null;

  return (
    <div className={`task-card ${task.completed ? 'task-card--done' : ''}`}>
      {/* Checkbox */}
      <button
        className={`check-btn ${task.completed ? 'check-btn--done' : ''}`}
        onClick={() => onToggle(task._id)}
        aria-label="Toggle complete"
      >
        {task.completed && '✓'}
      </button>

      {/* Content */}
      <div className="task-content">
        <div className="task-title-row">
          <span className={`task-title ${task.completed ? 'task-title--done' : ''}`}>
            {task.title}
          </span>
          <span className={pm.className}>{pm.label}</span>
        </div>

        {task.description && (
          <p className="task-description">{task.description}</p>
        )}

        {formattedDate && (
          <span className="task-due">Due {formattedDate}</span>
        )}
      </div>

      {/* Actions */}
      <div className="task-actions">
        <button className="btn btn-sm" onClick={() => onEdit(task)}>Edit</button>
        <button className="btn btn-sm btn-danger" onClick={() => onDelete(task._id)}>Delete</button>
      </div>
    </div>
  );
}

export default TaskCard;


// ─────────────────────────────────────────────────────────────
// TaskForm.js  — add / edit task modal
// ─────────────────────────────────────────────────────────────
import React, { useState } from 'react';

export function TaskForm({ task, onSubmit, onCancel }) {
  const [title, setTitle]             = useState(task?.title       || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority]       = useState(task?.priority    || 'medium');
  const [dueDate, setDueDate]         = useState(
    task?.dueDate ? task.dueDate.split('T')[0] : ''
  );
  const [error, setError]   = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) { setError('Title is required.'); return; }
    setError('');
    setSaving(true);
    try {
      await onSubmit({ title, description, priority, dueDate: dueDate || null });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save task.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <h2 className="modal-title">{task?._id ? 'Edit task' : 'New task'}</h2>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details…"
              rows={3}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div className="form-group">
              <label>Due date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn" onClick={onCancel}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : task?._id ? 'Save changes' : 'Add task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TaskForm;


// ─────────────────────────────────────────────────────────────
// TaskProgress.js  — stats bar at the top
// ─────────────────────────────────────────────────────────────
import React from 'react';

export function TaskProgress({ stats }) {
  const pct = stats.total === 0 ? 0 : Math.round((stats.completed / stats.total) * 100);

  return (
    <div className="progress-section">
      {/* Stat cards */}
      <div className="stat-cards">
        {[
          { label: 'Total',  value: stats.total },
          { label: 'Active', value: stats.active },
          { label: 'Done',   value: stats.completed },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <span className="stat-label">{s.label}</span>
            <span className="stat-value">{s.value}</span>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="progress-bar-wrap">
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="progress-pct">{pct}% complete</span>
      </div>
    </div>
  );
}

export default TaskProgress;
