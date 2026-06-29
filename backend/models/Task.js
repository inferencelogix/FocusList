const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true, trim: true },
  completed: { type: Boolean, default: false },
  status: { type: String, default: 'todo' },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  category: { type: String, enum: ['personal', 'work', 'study', 'other'], default: 'personal' },
  dueDate: { type: String, default: '' },
  dueTime: { type: String, default: '' },
  reminderDate: { type: String, default: '' },
  reminderTime: { type: String, default: '' },
  reminderSent: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
  fileUrl: { type: String, default: '' },
  fileName: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
