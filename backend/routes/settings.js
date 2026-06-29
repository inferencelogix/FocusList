const express = require('express');
const UserSettings = require('../models/UserSettings');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    let settings = await UserSettings.findOne({ user: req.user._id });
    if (!settings) {
      settings = await UserSettings.create({ user: req.user._id });
    }
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/', auth, async (req, res) => {
  try {
    const { soonThreshold, defaultReminderDate, defaultReminderTime, emailNotifications, defaultPriority, defaultCategory, customKanbanColumns, kanbanColumns } = req.body;
    const update = { soonThreshold, defaultReminderDate, defaultReminderTime, emailNotifications, defaultPriority, defaultCategory };
    if (customKanbanColumns) update.customKanbanColumns = customKanbanColumns;
    else if (kanbanColumns) update.customKanbanColumns = kanbanColumns.filter(c => !['todo', 'inprogress', 'done'].includes(c.id));
    const settings = await UserSettings.findOneAndUpdate(
      { user: req.user._id },
      update,
      { new: true, upsert: true, runValidators: true }
    );
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
