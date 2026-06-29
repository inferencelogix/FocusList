import { useRef } from 'react';
import TaskItem from './TaskItem';

export default function TaskList({ tasks, onToggle, onEdit, onDelete, onReorder, soonThreshold = 48 }) {
  const dragIndex = useRef(null);

  const handleDragStart = (e, index) => {
    dragIndex.current = index;
    e.dataTransfer.effectAllowed = 'move';
    e.target.classList.add('dragging');
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    if (dragIndex.current === null || dragIndex.current === dropIndex) return;
    const reordered = [...tasks];
    const [removed] = reordered.splice(dragIndex.current, 1);
    reordered.splice(dropIndex, 0, removed);
    onReorder(reordered.map(t => t._id));
    dragIndex.current = null;
  };

  if (tasks.length === 0) {
    return (
      <div className="task-list-wrapper">
        <div className="empty-state">
          <div className="empty-icon"><i className="fas fa-clipboard-list"></i></div>
          <h3>No tasks found</h3>
          <p>Add a new task to get started!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="task-list-wrapper">
      <ul id="taskList">
        {tasks.map((task, i) => (
          <TaskItem key={task._id} task={task} index={i} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} onDragStart={handleDragStart} onDragOver={handleDragOver} onDrop={handleDrop} soonThreshold={soonThreshold} />
        ))}
      </ul>
    </div>
  );
}
