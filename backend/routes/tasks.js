const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');

// All task routes require authentication
router.use(protect);

// ─── GET /api/tasks ───────────────────────────────────────────
// Get all tasks for the logged-in user (with optional filters)
router.get('/', async (req, res) => {
  try {
    const { priority, completed, sort = '-createdAt' } = req.query;

    // Build dynamic filter
    const filter = { user: req.user._id };
    if (priority) filter.priority = priority;
    if (completed !== undefined) filter.completed = completed === 'true';

    const tasks = await Task.find(filter).sort(sort);

    // Return stats along with tasks
    const total = await Task.countDocuments({ user: req.user._id });
    const completedCount = await Task.countDocuments({ user: req.user._id, completed: true });

    res.json({
      tasks,
      stats: { total, completed: completedCount, active: total - completedCount },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch tasks' });
  }
});

// ─── POST /api/tasks ──────────────────────────────────────────
// Create a new task
router.post('/', async (req, res) => {
  const { title, description, priority, dueDate } = req.body;

  if (!title?.trim()) {
    return res.status(400).json({ message: 'Task title is required' });
  }

  try {
    const task = await Task.create({
      user: req.user._id,
      title: title.trim(),
      description: description?.trim() || '',
      priority: priority || 'medium',
      dueDate: dueDate || null,
    });

    res.status(201).json({ task });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Failed to create task' });
  }
});

// ─── GET /api/tasks/:id ───────────────────────────────────────
// Get a single task by ID
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch task' });
  }
});

// ─── PUT /api/tasks/:id ───────────────────────────────────────
// Update a task
router.put('/:id', async (req, res) => {
  const { title, description, priority, completed, dueDate } = req.body;

  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Only update provided fields
    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (priority !== undefined) task.priority = priority;
    if (completed !== undefined) task.completed = completed;
    if (dueDate !== undefined) task.dueDate = dueDate || null;

    const updated = await task.save();
    res.json({ task: updated });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Failed to update task' });
  }
});

// ─── DELETE /api/tasks/:id ────────────────────────────────────
// Delete a task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete task' });
  }
});

// ─── PATCH /api/tasks/:id/toggle ─────────────────────────────
// Quick toggle completed status
router.patch('/:id/toggle', async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.completed = !task.completed;
    await task.save();

    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle task' });
  }
});

module.exports = router;
