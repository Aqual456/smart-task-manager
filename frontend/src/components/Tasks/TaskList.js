import React, { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import TaskCard    from './TaskCard';
import TaskForm    from './TaskForm';
import TaskProgress from './TaskProgress';

const FILTERS = [
  { key: 'all',       label: 'All' },
  { key: 'active',    label: 'Active' },
  { key: 'completed', label: 'Done' },
  { key: 'high',      label: 'High' },
  { key: 'medium',    label: 'Medium' },
  { key: 'low',       label: 'Low' },
];

export default function TaskList() {
  const [tasks, setTasks]           = useState([]);
  const [stats, setStats]           = useState({ total: 0, completed: 0, active: 0 });
  const [filter, setFilter]         = useState('all');
  const [showForm, setShowForm]     = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');

  // Fetch tasks from backend
  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await api.get('/tasks');
      setTasks(data.tasks);
      setStats(data.stats);
    } catch {
      setError('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // ── CRUD handlers ──────────────────────────────────────────
  const handleCreate = async (taskData) => {
    const { data } = await api.post('/tasks', taskData);
    setTasks((prev) => [data.task, ...prev]);
    setStats((s) => ({ ...s, total: s.total + 1, active: s.active + 1 }));
    setShowForm(false);
  };

  const handleUpdate = async (taskData) => {
    const { data } = await api.put(`/tasks/${editingTask._id}`, taskData);
    setTasks((prev) => prev.map((t) => (t._id === data.task._id ? data.task : t)));
    setEditingTask(null);
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    await api.delete(`/tasks/${id}`);
    const deleted = tasks.find((t) => t._id === id);
    setTasks((prev) => prev.filter((t) => t._id !== id));
    setStats((s) => ({
      total: s.total - 1,
      completed: deleted?.completed ? s.completed - 1 : s.completed,
      active: !deleted?.completed ? s.active - 1 : s.active,
    }));
  };

  const handleToggle = async (id) => {
    const { data } = await api.patch(`/tasks/${id}/toggle`);
    setTasks((prev) => prev.map((t) => (t._id === id ? data.task : t)));
    // Update stats
    const wasCompleted = tasks.find((t) => t._id === id)?.completed;
    setStats((s) => ({
      ...s,
      completed: wasCompleted ? s.completed - 1 : s.completed + 1,
      active:    wasCompleted ? s.active + 1    : s.active - 1,
    }));
  };

  // ── Filtering ─────────────────────────────────────────────
  const filtered = tasks.filter((t) => {
    if (filter === 'active')    return !t.completed;
    if (filter === 'completed') return t.completed;
    if (['high', 'medium', 'low'].includes(filter)) return t.priority === filter;
    return true;
  });

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="task-list-wrapper">
      {/* Header row */}
      <div className="task-list-header">
        <h2 className="task-list-title">My Tasks</h2>
        <button
          className="btn btn-primary"
          onClick={() => { setEditingTask(null); setShowForm(true); }}
        >
          + Add task
        </button>
      </div>

      {/* Progress */}
      <TaskProgress stats={stats} />

      {/* Filter tabs */}
      <div className="filter-tabs">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={`filter-tab ${filter === f.key ? 'active' : ''}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Task form (modal) */}
      {showForm && (
        <TaskForm
          task={editingTask}
          onSubmit={editingTask ? handleUpdate : handleCreate}
          onCancel={() => { setShowForm(false); setEditingTask(null); }}
        />
      )}

      {/* States */}
      {loading && <p className="state-msg">Loading tasks…</p>}
      {error   && <p className="state-msg error">{error}</p>}

      {/* Task cards */}
      {!loading && (
        <div className="task-cards">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">○</span>
              <p>No tasks here — add one to get started</p>
            </div>
          ) : (
            filtered.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onToggle={handleToggle}
                onEdit={(t) => { setEditingTask(t); setShowForm(true); }}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
