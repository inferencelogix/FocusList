import { useState } from 'react';
import DateTimePicker from './DateTimePicker';

export default function TaskForm({ onAdd, defaultPriority = 'medium', defaultCategory = 'personal', defaultReminderDate = '', defaultReminderTime = '09:00', kanbanColumns = [] }) {
  const [text, setText] = useState('');
  const [priority, setPriority] = useState(defaultPriority);
  const [category, setCategory] = useState(defaultCategory);
  const [status, setStatus] = useState(kanbanColumns[0]?.id || 'todo');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [showDue, setShowDue] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    let reminderDate = defaultReminderDate || dueDate || '';
    let reminderTime = defaultReminderTime || dueTime || '';
    onAdd({ text: text.trim(), priority, category, status, dueDate, dueTime, reminderDate, reminderTime, file: null });
    setText('');
    setDueDate('');
    setDueTime('');
    setShowDue(false);
  };

  return (
    <form className="add-task-section" onSubmit={handleSubmit}>
      <div className="input-group">
        <input type="text" value={text} onChange={e => setText(e.target.value)} placeholder="What do you need to do?" autoFocus />
        <button type="submit" className="btn-primary"><i className="fas fa-plus"></i> Add</button>
      </div>
      <div className="task-options">
        <div className="option-group">
          <label><i className="fas fa-flag"></i></label>
          <select value={priority} onChange={e => setPriority(e.target.value)}>
            <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
          </select>
        </div>
        <div className="option-group">
          <label><i className="fas fa-tag"></i></label>
          <select value={category} onChange={e => setCategory(e.target.value)}>
            <option value="personal">Personal</option><option value="work">Work</option><option value="study">Study</option><option value="other">Other</option>
          </select>
        </div>
        <div className="option-group">
          <label><i className="fas fa-list-check"></i></label>
          <select value={status} onChange={e => setStatus(e.target.value)}>
            {kanbanColumns.map(col => (
              <option key={col.id} value={col.id}>{col.label}</option>
            ))}
          </select>
        </div>
        <div className="option-group">
          <button type="button" className={`task-due-toggle ${showDue || dueDate ? 'active' : ''}`} onClick={() => setShowDue(v => !v)}>
            <i className="fas fa-calendar-alt"></i> Due date
          </button>
        </div>
      </div>
      {(showDue || dueDate) && (
        <div className="task-due-picker">
          <DateTimePicker
            date={dueDate}
            time={dueTime}
            onDateChange={setDueDate}
            onTimeChange={setDueTime}
            label="Due date & time"
            icon="fa-calendar-alt"
            compact
            clearTitle="Clear due date"
          />
        </div>
      )}
    </form>
  );
}
