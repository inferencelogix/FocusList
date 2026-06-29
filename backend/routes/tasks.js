const express = require('express');
const multer = require('multer');
const path = require('path');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'uploads')),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

router.get('/', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ order: 1, createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', auth, upload.single('file'), async (req, res) => {
  try {
    const { text, priority, category, dueDate, dueTime, reminderDate, reminderTime, status, completed } = req.body;
    const count = await Task.countDocuments({ user: req.user._id });
    const taskData = {
      user: req.user._id, text, priority, category, dueDate, dueTime, reminderDate, reminderTime,
      status: status || 'todo',
      completed: completed === 'true' || completed === true || status === 'done',
      order: count
    };
    if (req.file) {
      taskData.fileUrl = '/uploads/' + req.file.filename;
      taskData.fileName = req.file.originalname;
    }
    const task = await Task.create(taskData);
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', auth, upload.single('file'), async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.fileUrl = '/uploads/' + req.file.filename;
      updateData.fileName = req.file.originalname;
    }
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      updateData,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/reorder/all', auth, async (req, res) => {
  try {
    const { ids } = req.body;
    for (let i = 0; i < ids.length; i++) {
      await Task.findOneAndUpdate({ _id: ids[i], user: req.user._id }, { order: i });
    }
    res.json({ message: 'Reordered' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/completed/all', auth, async (req, res) => {
  try {
    await Task.deleteMany({ user: req.user._id, completed: true });
    res.json({ message: 'Completed tasks cleared' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/all', auth, async (req, res) => {
  try {
    await Task.deleteMany({ user: req.user._id });
    res.json({ message: 'All tasks deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
