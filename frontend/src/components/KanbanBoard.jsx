import { useState, useEffect, useRef } from 'react';
import { newColumnId, nextColumnColor, isFixedColumn } from '../constants/kanban';
import { formatDue, isTaskOverdue } from '../utils/reminder';

const VISIBLE_PER_COLUMN = 6;
const FULL_BOARD_THRESHOLD = 15;

const priorityConfig = {
  high: { label: 'High', color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
  medium: { label: 'Medium', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  low: { label: 'Low', color: '#10b981', bg: 'rgba(16,185,129,0.12)' }
};

function KanbanCard({ task, columnColor, columns, onEdit, onUpdateStatus }) {
  const [menuPos, setMenuPos] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);
  const menuOpen = menuPos !== null;

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e) => {
      if (menuRef.current?.contains(e.target) || btnRef.current?.contains(e.target)) return;
      setMenuPos(null);
    };
    const dismiss = () => setMenuPos(null);
    document.addEventListener('mousedown', close);
    window.addEventListener('scroll', dismiss, true);
    window.addEventListener('resize', dismiss);
    return () => {
      document.removeEventListener('mousedown', close);
      window.removeEventListener('scroll', dismiss, true);
      window.removeEventListener('resize', dismiss);
    };
  }, [menuOpen]);

  const toggleMenu = () => {
    if (menuOpen) { setMenuPos(null); return; }
    const r = btnRef.current.getBoundingClientRect();
    setMenuPos({ top: r.bottom + 4, left: Math.min(r.left, window.innerWidth - 180) });
  };

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ id: task._id, status: task.status }));
    e.dataTransfer.effectAllowed = 'move';
    e.currentTarget.classList.add('kanban-card-dragging');
  };

  const handleDragEnd = (e) => {
    e.currentTarget.classList.remove('kanban-card-dragging');
  };

  const moveTo = (colId) => {
    setMenuPos(null);
    if ((task.status || 'todo') !== colId) onUpdateStatus?.(task._id, colId);
  };

  const isOverdue = isTaskOverdue(task);
  const priority = priorityConfig[task.priority] || priorityConfig.medium;

  return (
    <div
      className="kanban-card"
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      style={{ borderLeftColor: columnColor }}
    >
      <div className="kanban-card-top">
        <span className="kanban-card-priority" style={{ background: priority.bg, color: priority.color }}>
          {priority.label}
        </span>
        <span className="kanban-card-category">{task.category}</span>
      </div>
      <div className="kanban-card-title" onClick={() => onEdit?.(task)} style={{ cursor: 'pointer' }}>{task.text}</div>
      <div className="kanban-card-footer">
        {task.dueDate && (
          <span className={`kanban-card-date ${isOverdue ? 'overdue' : ''}`}>
            <i className="fa-regular fa-calendar"></i>
            {formatDue(task)}
          </span>
        )}
        <div className="kanban-card-move">
          <button ref={btnRef} type="button" className="kanban-card-move-btn" title="Move to column" onClick={toggleMenu}>
            <i className="fa-solid fa-arrow-right-arrow-left"></i>
          </button>
          {menuOpen && (
            <div className="kanban-card-menu" ref={menuRef} style={{ top: menuPos.top, left: menuPos.left }}>
              <span className="kanban-card-menu-label">Move to</span>
              {columns.map(col => (
                <button
                  key={col.id}
                  type="button"
                  className={`kanban-card-menu-item ${(task.status || 'todo') === col.id ? 'active' : ''}`}
                  onClick={() => moveTo(col.id)}
                  disabled={(task.status || 'todo') === col.id}
                >
                  <span className="kanban-card-menu-dot" style={{ background: col.color }} />
                  {col.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function KanbanBoard({ tasks, columns, onUpdateStatus, onEdit, onColumnsChange, onClearCompleted, onSwitchView }) {
  const [dragOverColumn, setDragOverColumn] = useState(null);
  const [addingColumn, setAddingColumn] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [expandedColumns, setExpandedColumns] = useState({});

  const customCount = columns.filter(c => !isFixedColumn(c.id)).length;

  const handleDragOver = (e, colId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== colId) setDragOverColumn(colId);
  };

  const handleDragLeave = (e, colId) => {
    if (e.currentTarget === e.target || e.currentTarget.contains(e.relatedTarget)) return;
    if (dragOverColumn === colId) setDragOverColumn(null);
  };

  const handleDrop = (e, colId) => {
    e.preventDefault();
    setDragOverColumn(null);
    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      if (data.status !== colId) onUpdateStatus(data.id, colId);
    } catch {}
  };

  const getTasksForColumn = (colId) => tasks.filter(t => (t.status || 'todo') === colId);

  const toggleExpand = (colId) => {
    setExpandedColumns(prev => ({ ...prev, [colId]: !prev[colId] }));
  };

  const handleAddColumn = (e) => {
    e.preventDefault();
    const label = newLabel.trim();
    if (!label) return;
    const col = { id: newColumnId(label), label, color: nextColumnColor(customCount), isDone: false };
    onColumnsChange([...columns, col]);
    setNewLabel('');
    setAddingColumn(false);
  };

  const handleDeleteColumn = (col) => {
    if (isFixedColumn(col.id)) return;
    const colTasks = getTasksForColumn(col.id);
    if (colTasks.length > 0 && !confirm(`Delete "${col.label}"? ${colTasks.length} task(s) will move to Done.`)) return;
    colTasks.forEach(t => onUpdateStatus(t._id, 'done'));
    onColumnsChange(columns.filter(c => c.id !== col.id));
  };

  const isBoardFull = tasks.length >= FULL_BOARD_THRESHOLD;
  const hasCrowdedColumn = columns.some(col => getTasksForColumn(col.id).length > VISIBLE_PER_COLUMN);

  return (
    <>
      {isBoardFull && (
        <div className="kanban-full-banner">
          <i className="fas fa-info-circle" />
          <span>Board is getting full ({tasks.length} tasks). Try:</span>
          <button type="button" className="kanban-full-action" onClick={onClearCompleted}>Clear completed</button>
          <button type="button" className="kanban-full-action" onClick={onSwitchView}>List view</button>
        </div>
      )}
      <div className="kanban-toolbar">
        <span className="kanban-toolbar-label"><i className="fas fa-columns" /> Todo → In Progress → Done</span>
        {!addingColumn ? (
          <button type="button" className="kanban-toolbar-add" onClick={() => setAddingColumn(true)}>
            <i className="fas fa-plus" /> Add column after Done
          </button>
        ) : (
          <form className="kanban-toolbar-form" onSubmit={handleAddColumn}>
            <input
              type="text"
              value={newLabel}
              onChange={e => setNewLabel(e.target.value)}
              placeholder="e.g. Marketing, Review..."
              autoFocus
              maxLength={30}
            />
            <button type="submit" className="btn-primary" style={{ padding: '6px 12px', fontSize: 12 }}>Add</button>
            <button type="button" className="btn-secondary" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => { setAddingColumn(false); setNewLabel(''); }}>Cancel</button>
          </form>
        )}
      </div>
      <div className="kanban-board-scroll">
        <div className="kanban-board">
          {columns.map(col => {
            const colTasks = getTasksForColumn(col.id);
            const expanded = expandedColumns[col.id];
            const hasMore = colTasks.length > VISIBLE_PER_COLUMN;
            const visibleTasks = expanded || !hasMore ? colTasks : colTasks.slice(0, VISIBLE_PER_COLUMN);
            const hiddenCount = colTasks.length - VISIBLE_PER_COLUMN;
            const canDelete = !isFixedColumn(col.id);

            return (
              <div
                key={col.id}
                className={`kanban-column-wrapper ${isFixedColumn(col.id) ? 'kanban-column-fixed' : 'kanban-column-custom'}`}
                onDragOver={(e) => handleDragOver(e, col.id)}
                onDragLeave={(e) => handleDragLeave(e, col.id)}
                onDrop={(e) => handleDrop(e, col.id)}
              >
                <div
                  className={`kanban-column ${dragOverColumn === col.id ? 'kanban-column-over' : ''} ${colTasks.length > VISIBLE_PER_COLUMN ? 'kanban-column-crowded' : ''}`}
                >
                  <div className="kanban-column-head" style={{ borderBottomColor: col.color }}>
                    <div className="kanban-column-head-left">
                      <span className="kanban-column-dot" style={{ background: col.color }} />
                      <span className="kanban-column-title">{col.label}</span>
                    </div>
                    <div className="kanban-column-head-right">
                      <span className="kanban-column-badge">{colTasks.length}</span>
                      {canDelete && (
                        <button type="button" className="kanban-column-delete" onClick={() => handleDeleteColumn(col)} title="Remove column">
                          <i className="fas fa-times" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="kanban-column-body">
                    {colTasks.length === 0 ? (
                      <div className="kanban-empty">
                        <span>Drop tasks here</span>
                      </div>
                    ) : (
                      <>
                        {visibleTasks.map(task => (
                          <KanbanCard key={task._id} task={task} columnColor={col.color} columns={columns} onEdit={onEdit} onUpdateStatus={onUpdateStatus} />
                        ))}
                        {hasMore && (
                          <button type="button" className="kanban-show-more" onClick={() => toggleExpand(col.id)}>
                            {expanded ? (
                              <><i className="fas fa-chevron-up" /> Show less</>
                            ) : (
                              <><i className="fas fa-chevron-down" /> Show {hiddenCount} more</>
                            )}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

        </div>
      </div>
      {hasCrowdedColumn && !isBoardFull && (
        <p className="kanban-scroll-hint"><i className="fas fa-arrows-alt-h" /> Swipe horizontally to see all columns</p>
      )}
    </>
  );
}
