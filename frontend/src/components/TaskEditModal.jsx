import { useState } from 'react';
import DocumentViewer from './DocumentViewer';
import ReminderPicker from './ReminderPicker';
import DateTimePicker from './DateTimePicker';

export default function TaskEditModal({ task, onSave, onClose, kanbanColumns = [] }) {
  const [text, setText] = useState(task.text);
  const [priority, setPriority] = useState(task.priority);
  const [category, setCategory] = useState(task.category);
  const [status, setStatus] = useState(task.status || 'todo');
  const [dueDate, setDueDate] = useState(task.dueDate || '');
  const [dueTime, setDueTime] = useState(task.dueTime || '');
  const [reminderDate, setReminderDate] = useState(task.reminderDate || '');
  const [reminderTime, setReminderTime] = useState(task.reminderTime || '');
  const [file, setFile] = useState(null);
  const [viewDoc, setViewDoc] = useState(false);

  const handleSave = () => {
    if (!text.trim()) return;
    const data = {
      text: text.trim(), priority, category, status,
      completed: kanbanColumns.find(c => c.id === status)?.isDone ?? status === 'done',
      dueDate,
      dueTime,
      reminderDate,
      reminderTime
    };
    if (file) data.file = file;
    onSave(task._id, data);
    onClose();
  };

  return (
    <div className="modal-overlay active" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        <div className="modal-header">
          <h2><i className="fas fa-pen"></i> Edit Task</h2>
          <button className="icon-btn" onClick={onClose}><i className="fas fa-times"></i></button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label>Task</label>
            <input type="text" value={text} onChange={e => setText(e.target.value)} autoFocus />
          </div>
          <div className="form-group">
            <label>Priority</label>
            <select value={priority} onChange={e => setPriority(e.target.value)} style={{ width: '100%', padding: '12px 16px', border: '2px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14, fontFamily: 'inherit', background: 'var(--input-bg)', color: 'var(--text-primary)', outline: 'none' }}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
          <div className="form-group">
            <label>Category</label>
            <select value={category} onChange={e => setCategory(e.target.value)} style={{ width: '100%', padding: '12px 16px', border: '2px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14, fontFamily: 'inherit', background: 'var(--input-bg)', color: 'var(--text-primary)', outline: 'none' }}>
              <option value="personal">Personal</option>
              <option value="work">Work</option>
              <option value="study">Study</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label>Status</label>
            <select value={status} onChange={e => setStatus(e.target.value)} style={{ width: '100%', padding: '12px 16px', border: '2px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: 14, fontFamily: 'inherit', background: 'var(--input-bg)', color: 'var(--text-primary)', outline: 'none' }}>
              {kanbanColumns.map(col => (
                <option key={col.id} value={col.id}>{col.label}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <DateTimePicker
              date={dueDate}
              time={dueTime}
              onDateChange={setDueDate}
              onTimeChange={setDueTime}
              label="Due date & time"
              icon="fa-calendar-alt"
              clearTitle="Clear due date"
            />
          </div>
          <div className="form-group">
            <label>Reminder — pick your own date & time</label>
            <ReminderPicker
              reminderDate={reminderDate}
              reminderTime={reminderTime}
              onDateChange={setReminderDate}
              onTimeChange={setReminderTime}
            />
          </div>
          <div className="form-group">
            <label>Guide File (PDF/Word)</label>
            <input type="file" accept=".pdf,.doc,.docx" onChange={e => setFile(e.target.files[0])} />
            {task.fileUrl && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{task.fileName || 'File attached'}</span>
                <button type="button" className="btn-secondary" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => setViewDoc(true)}>
                  <i className="fas fa-eye"></i> Read
                </button>
              </div>
            )}
            {file && (
              <p style={{ fontSize: 12, color: 'var(--success)', marginTop: 4 }}>
                New file selected: {file.name}
              </p>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 20 }}>
            <button className="btn-secondary" onClick={onClose}>Cancel</button>
            <button className="btn-primary" onClick={handleSave}>
              <i className="fas fa-save"></i> Save
            </button>
          </div>
        </div>
      </div>
      {viewDoc && (
        <DocumentViewer fileUrl={task.fileUrl} fileName={task.fileName} onClose={() => setViewDoc(false)} />
      )}
    </div>
  );
}
