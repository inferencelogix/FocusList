import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Header from '../components/Header';
import TaskForm from '../components/TaskForm';
import SearchBar from '../components/SearchBar';
import FilterBar from '../components/FilterBar';
import TaskList from '../components/TaskList';
import KanbanBoard from '../components/KanbanBoard';
import TaskEditModal from '../components/TaskEditModal';
import ExportButtons from '../components/ExportButtons';
import { DEFAULT_KANBAN_COLUMNS, mergeKanbanColumns, extractCustomColumns, parseCustomColumnsFromSettings } from '../constants/kanban';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function TodoPage() {
  const { token, user } = useAuth();
  const { socket } = useSocket();
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [editTask, setEditTask] = useState(null);
  const [dark, setDark] = useState(localStorage.getItem('todoTheme') === 'dark');
  const [viewMode, setViewMode] = useState(() => localStorage.getItem('todoViewMode') || 'list');

  const [settings, setSettings] = useState({
    soonThreshold: 48,
    defaultPriority: 'medium',
    defaultCategory: 'personal',
    defaultReminderDate: '',
    defaultReminderTime: '09:00',
    customKanbanColumns: [],
    kanbanColumns: DEFAULT_KANBAN_COLUMNS
  });

  const isDoneStatus = (status) => settings.kanbanColumns.find(c => c.id === status)?.isDone ?? status === 'done';
  const firstActiveColumn = () => settings.kanbanColumns.find(c => !c.isDone)?.id || 'todo';
  const doneColumnId = () => settings.kanbanColumns.find(c => c.isDone)?.id || 'done';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : '');
    localStorage.setItem('todoTheme', dark ? 'dark' : 'light');
  }, [dark]);

  const config = { headers: { Authorization: `Bearer ${token}` } };

  const fetchTasks = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/tasks`, config);
      setTasks(res.data);
    } catch {}
  }, [token]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  useEffect(() => {
    axios.get(`${API}/settings`, config).then(res => {
      const s = res.data;
      const custom = parseCustomColumnsFromSettings(s);
      setSettings({
        soonThreshold: s.soonThreshold ?? 48,
        defaultPriority: s.defaultPriority || 'medium',
        defaultCategory: s.defaultCategory || 'personal',
        defaultReminderDate: s.defaultReminderDate || '',
        defaultReminderTime: s.defaultReminderTime || '09:00',
        customKanbanColumns: custom,
        kanbanColumns: mergeKanbanColumns(custom)
      });
    }).catch(() => {});
  }, [token]);

  useEffect(() => {
    if (!socket) return;
    socket.on('task:created', fetchTasks);
    socket.on('task:updated', fetchTasks);
    socket.on('task:deleted', fetchTasks);
    return () => {
      socket.off('task:created', fetchTasks);
      socket.off('task:updated', fetchTasks);
      socket.off('task:deleted', fetchTasks);
    };
  }, [socket, fetchTasks]);

  const addTask = async (data) => {
    const fd = new FormData();
    fd.append('text', data.text);
    fd.append('priority', data.priority);
    fd.append('category', data.category);
    fd.append('status', data.status || 'todo');
    fd.append('completed', isDoneStatus(data.status || 'todo') ? 'true' : 'false');
    fd.append('dueDate', data.dueDate || '');
    fd.append('dueTime', data.dueTime || '');
    fd.append('reminderDate', data.reminderDate || '');
    fd.append('reminderTime', data.reminderTime || '');
    if (data.file) fd.append('file', data.file);
    const res = await axios.post(`${API}/tasks`, fd, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
    setTasks(prev => [...prev, res.data]);
    if (socket) socket.emit('task:create', res.data);
  };

  const updateTask = async (id, data) => {
    if (data.file) {
      const fd = new FormData();
      fd.append('file', data.file);
      delete data.file;
      for (const k in data) fd.append(k, data[k]);
      const res = await axios.put(`${API}/tasks/${id}`, fd, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
      setTasks(prev => prev.map(t => t._id === id ? res.data : t));
      if (socket) socket.emit('task:update', res.data);
    } else {
      const res = await axios.put(`${API}/tasks/${id}`, data, config);
      setTasks(prev => prev.map(t => t._id === id ? res.data : t));
      if (socket) socket.emit('task:update', res.data);
    }
  };

  const deleteTask = async (id) => {
    await axios.delete(`${API}/tasks/${id}`, config);
    setTasks(prev => prev.filter(t => t._id !== id));
    if (socket) socket.emit('task:delete', { id });
  };

  const clearCompleted = async () => {
    await axios.delete(`${API}/tasks/completed/all`, config);
    fetchTasks();
  };

  const deleteAll = async () => {
    if (!confirm('Delete all tasks?')) return;
    await axios.delete(`${API}/tasks/all`, config);
    fetchTasks();
  };

  const reorderTasks = async (ids) => {
    await axios.put(`${API}/tasks/reorder/all`, { ids }, config);
  };

  const handleToggle = (id, data) => {
    const task = tasks.find(t => t._id === id);
    if ('completed' in data && task) {
      const completed = data.completed;
      const status = completed ? doneColumnId() : (isDoneStatus(task.status) ? firstActiveColumn() : task.status || 'todo');
      updateTask(id, { completed, status });
    } else {
      updateTask(id, data);
    }
  };

  const updateStatus = (id, status) => {
    updateTask(id, { status, completed: isDoneStatus(status) });
  };

  const saveKanbanColumns = (allColumns) => {
    const custom = extractCustomColumns(allColumns);
    setSettings(prev => {
      const next = { ...prev, customKanbanColumns: custom, kanbanColumns: mergeKanbanColumns(custom) };
      axios.put(`${API}/settings`, {
        soonThreshold: next.soonThreshold,
        defaultReminderDate: next.defaultReminderDate,
        defaultReminderTime: next.defaultReminderTime,
        emailNotifications: next.emailNotifications,
        defaultPriority: next.defaultPriority,
        defaultCategory: next.defaultCategory,
        customKanbanColumns: custom
      }, config).catch(() => {});
      return next;
    });
  };

  const cycleView = () => {
    const modes = ['list', 'grid', 'board'];
    const next = modes[(modes.indexOf(viewMode) + 1) % modes.length];
    setViewMode(next);
    localStorage.setItem('todoViewMode', next);
  };

  const viewIcons = { list: 'fa-list', grid: 'fa-grip', board: 'fa-columns' };
  const viewTitles = { list: 'List view', grid: 'Grid view', board: 'Board view' };

  const filtered = tasks.filter(t => {
    const matchSearch = !search || t.text.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'active' && !t.completed) || (filter === 'completed' && t.completed);
    return matchSearch && matchFilter;
  });

  return (
    <div className="app">
      <Header dark={dark} setDark={setDark} user={user} />
      <main className="main-card">
        <TaskForm
          onAdd={addTask}
          defaultPriority={settings.defaultPriority}
          defaultCategory={settings.defaultCategory}
          defaultReminderDate={settings.defaultReminderDate}
          defaultReminderTime={settings.defaultReminderTime}
          kanbanColumns={settings.kanbanColumns}
        />
        <div className="controls">
          <SearchBar search={search} setSearch={setSearch} />
          <button className="icon-btn" onClick={cycleView} title={viewTitles[viewMode]}>
            <i className={`fas ${viewIcons[viewMode]}`}></i>
          </button>
        </div>
        <FilterBar filter={filter} setFilter={setFilter} />
        {viewMode === 'board' ? (
          <KanbanBoard
            tasks={filtered}
            columns={settings.kanbanColumns}
            onUpdateStatus={updateStatus}
            onEdit={setEditTask}
            onColumnsChange={saveKanbanColumns}
            onClearCompleted={clearCompleted}
            onSwitchView={() => { setViewMode('list'); localStorage.setItem('todoViewMode', 'list'); }}
          />
        ) : (
          <div className={viewMode === 'grid' ? 'view-grid' : ''}>
            <TaskList tasks={filtered} onToggle={handleToggle} onEdit={setEditTask} onDelete={deleteTask} onReorder={reorderTasks} soonThreshold={settings.soonThreshold} />
          </div>
        )}
        <div className="footer-actions">
          <button className="btn-secondary" onClick={clearCompleted}><i className="fas fa-check-double"></i> Clear Completed</button>
          <button className="btn-danger" onClick={deleteAll}><i className="fas fa-trash-alt"></i> Delete All</button>
        </div>
        <ExportButtons tasks={tasks} />
      </main>
      {editTask && (
        <TaskEditModal
          task={editTask}
          kanbanColumns={settings.kanbanColumns}
          onSave={updateTask}
          onClose={() => setEditTask(null)}
        />
      )}
    </div>
  );
}
