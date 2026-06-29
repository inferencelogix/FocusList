const mongoose = require('mongoose');

const kanbanColumnSchema = new mongoose.Schema({
  id: { type: String, required: true },
  label: { type: String, required: true },
  color: { type: String, default: '#6366f1' },
  isDone: { type: Boolean, default: false }
}, { _id: false });

const userSettingsSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  soonThreshold: { type: Number, default: 48 },
  defaultReminderDate: { type: String, default: '' },
  defaultReminderTime: { type: String, default: '09:00' },
  emailNotifications: { type: Boolean, default: true },
  defaultPriority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  defaultCategory: { type: String, enum: ['personal', 'work', 'study', 'other'], default: 'personal' },
  customKanbanColumns: {
    type: [kanbanColumnSchema],
    default: () => []
  },
  /** @deprecated legacy — only custom columns should be stored here too */
  kanbanColumns: {
    type: [kanbanColumnSchema],
    default: () => []
  }
}, { timestamps: true });

module.exports = mongoose.model('UserSettings', userSettingsSchema);
