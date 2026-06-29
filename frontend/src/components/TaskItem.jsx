import { useState } from 'react';
import DocumentViewer from './DocumentViewer';
import { formatReminder, formatDue, isTaskOverdue, isTaskDueSoon } from '../utils/reminder';

export default function TaskItem({ task, onToggle, onEdit, onDelete, onDragStart, onDragOver, onDrop, index, soonThreshold = 48 }) {
  const [viewDoc, setViewDoc] = useState(false);

  const isOverdue = isTaskOverdue(task);
  const isSoon = isTaskDueSoon(task, soonThreshold);

  const getBadgeClass = (type) => {
    if (type === 'high') return 'badge-high';
    if (type === 'medium') return 'badge-medium';
    if (type === 'low') return 'badge-low';
    return '';
  };

  return (
    <>
      <li
        className={`task-item priority-${task.priority} ${task.completed ? 'completed' : ''}`}
        draggable
        onDragStart={(e) => onDragStart(e, index)}
        onDragOver={onDragOver}
        onDrop={(e) => onDrop(e, index)}
      >
        <input type="checkbox" className="task-checkbox" checked={task.completed} onChange={() => onToggle(task._id, { completed: !task.completed })} />
        <div className="task-content" style={{ flex: 1, minWidth: 0 }}>
          <div className="task-text">{task.text}</div>
          <div className="task-meta">
            <span className={`badge ${getBadgeClass(task.priority)}`}><i className="fas fa-flag"></i> {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>
            <span className="badge badge-category"><i className="fas fa-tag"></i> {task.category.charAt(0).toUpperCase() + task.category.slice(1)}</span>
            {task.dueDate && (
              <span className="badge badge-due">
                <i className="fas fa-calendar-alt"></i> Due: {formatDue(task)}
              </span>
            )}
            {isSoon && (
              <span className="badge badge-soon">
                <i className="fas fa-hourglass-half"></i> Soon
              </span>
            )}
            {isOverdue && (
              <span className="badge badge-overdue">
                <i className="fas fa-exclamation-circle"></i> Overdue
              </span>
            )}
            {task.reminderTime && (
              <span className="badge badge-reminder"><i className="fas fa-bell"></i> {formatReminder(task)}</span>
            )}
            {task.fileUrl && (
              <button type="button" className="badge badge-file" onClick={() => setViewDoc(true)}>
                <i className="fas fa-paperclip"></i> {task.fileName || 'View file'}
              </button>
            )}
          </div>
        </div>
        <div className="task-actions">
          <button className="task-action-btn edit" onClick={() => onEdit(task)} title="Edit">
            <i className="fas fa-pen"></i>
          </button>
          <button className="task-action-btn delete" onClick={() => onDelete(task._id)} title="Delete">
            <i className="fas fa-trash-can"></i>
          </button>
        </div>
      </li>
      {viewDoc && (
        <DocumentViewer fileUrl={task.fileUrl} fileName={task.fileName} onClose={() => setViewDoc(false)} />
      )}
    </>
  );
}
