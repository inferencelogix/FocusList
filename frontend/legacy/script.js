document.addEventListener('DOMContentLoaded', () => {

  const taskInput = document.getElementById('taskInput');
  const addBtn = document.getElementById('addBtn');
  const taskList = document.getElementById('taskList');
  const searchInput = document.getElementById('searchInput');
  const filterTabs = document.querySelectorAll('.filter-tab');
  const prioritySelect = document.getElementById('prioritySelect');
  const categorySelect = document.getElementById('categorySelect');
  const dueDateTimeInput = document.getElementById('dueDateTimeInput');
  const themeToggle = document.getElementById('themeToggle');
  const sortBtn = document.getElementById('sortBtn');
  const viewToggle = document.getElementById('viewToggle');
  const totalTasks = document.getElementById('totalTasks');
  const completedTasks = document.getElementById('completedTasks');
  const pendingTasks = document.getElementById('pendingTasks');
  const totalBadge = document.getElementById('totalBadge');
  const emptyState = document.getElementById('emptyState');
  const clearCompletedBtn = document.getElementById('clearCompletedBtn');
  const deleteAllBtn = document.getElementById('deleteAllBtn');
  const statsBtn = document.getElementById('statsBtn');
  const statsModal = document.getElementById('statsModal');
  const statsBody = document.getElementById('statsBody');
  const closeStatsBtn = document.getElementById('closeStatsBtn');
  const exportCsvBtn = document.getElementById('exportCsvBtn');
  const exportPdfBtn = document.getElementById('exportPdfBtn');
  const exportPrintBtn = document.getElementById('exportPrintBtn');

  let tasks = [];
  let currentFilter = 'all';
  let searchQuery = '';
  let dragStartIndex = null;
  let viewMode = 'list';

  function loadTasks() {
    try {
      const saved = localStorage.getItem('todoAppTasks');
      if (saved) {
        tasks = JSON.parse(saved);
      }
    } catch {
      tasks = [];
    }
  }

  function saveTasks() {
    localStorage.setItem('todoAppTasks', JSON.stringify(tasks));
  }

  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  function formatTime(timeStr) {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const h12 = hour % 12 || 12;
    return `${h12}:${m} ${ampm}`;
  }

  function isOverdue(dateStr) {
    if (!dateStr) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dateStr + 'T00:00:00');
    return due < today;
  }

  function addTask() {
    const text = taskInput.value.trim();
    if (!text) {
      taskInput.focus();
      taskInput.style.borderColor = 'var(--danger)';
      setTimeout(() => { taskInput.style.borderColor = ''; }, 1000);
      return;
    }

    const isDuplicate = tasks.some(t => t.text.toLowerCase() === text.toLowerCase());
    if (isDuplicate) {
      alert('This task already exists!');
      return;
    }

    const dt = dueDateTimeInput.value;
    const dueDate = dt ? dt.slice(0, 10) : '';
    const reminderTime = dt ? dt.slice(11, 16) : '';

    const task = {
      id: generateId(),
      text,
      completed: false,
      priority: prioritySelect.value,
      category: categorySelect.value,
      dueDate,
      reminderTime,
      reminderSent: false,
      createdAt: Date.now()
    };

    tasks.push(task);
    taskInput.value = '';
    dueDateTimeInput.value = '';
    saveTasks();
    render();
    taskInput.focus();
  }

  function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const li = document.querySelector(`[data-id="${id}"]`);
    const textEl = li ? li.querySelector('.task-text') : null;

    const newText = prompt('Edit task:', task.text);
    if (newText && newText.trim() !== task.text) {
      const trimmed = newText.trim();
      const isDuplicate = tasks.some(t => t.text.toLowerCase() === trimmed.toLowerCase() && t.id !== id);
      if (isDuplicate) {
        alert('A task with this name already exists!');
        return;
      }
      task.text = trimmed;
      saveTasks();
      render();
    }
  }

  function deleteTask(id) {
    const item = document.querySelector(`[data-id="${id}"]`);
    if (item) {
      item.classList.add('removing');
      setTimeout(() => {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        render();
      }, 250);
    } else {
      tasks = tasks.filter(t => t.id !== id);
      saveTasks();
      render();
    }
  }

  function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      saveTasks();
      render();
    }
  }

  function clearCompleted() {
    const hasCompleted = tasks.some(t => t.completed);
    if (!hasCompleted) return;
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    render();
  }

  function deleteAll() {
    if (tasks.length === 0) return;
    if (confirm('Delete all tasks?')) {
      tasks = [];
      saveTasks();
      render();
    }
  }

  function sortTasks() {
    if (tasks.length < 2) return;
    tasks.sort((a, b) => a.text.toLowerCase().localeCompare(b.text.toLowerCase()));
    saveTasks();
    render();
  }

  function getFilteredTasks() {
    let filtered = [...tasks];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(t => t.text.toLowerCase().includes(q));
    }

    if (currentFilter === 'active') {
      filtered = filtered.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
      filtered = filtered.filter(t => t.completed);
    }

    return filtered;
  }

  function render() {
    const filtered = getFilteredTasks();
    const total = tasks.length;
    const doneCount = tasks.filter(t => t.completed).length;
    const activeCount = total - doneCount;

    totalBadge.textContent = total;
    totalTasks.textContent = total;
    pendingTasks.textContent = activeCount;
    completedTasks.textContent = doneCount;

    taskList.innerHTML = '';
    document.querySelector('.task-list-wrapper').className = `task-list-wrapper view-${viewMode}`;

    if (filtered.length === 0) {
      emptyState.style.display = 'block';
    } else {
      emptyState.style.display = 'none';
    }

    viewToggle.innerHTML = viewMode === 'list'
      ? '<i class="fas fa-th-large"></i>'
      : '<i class="fas fa-list"></i>';

    filtered.forEach((task, index) => {
      const li = document.createElement('li');
      li.className = 'task-item';
      li.dataset.id = task.id;
      li.dataset.index = index;

      if (task.completed) li.classList.add('completed');
      li.classList.add('priority-' + task.priority);
      li.draggable = true;

      const priorityLabel = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
      const categoryLabel = task.category.charAt(0).toUpperCase() + task.category.slice(1);
      const isOverdueTask = isOverdue(task.dueDate) && !task.completed;

      let dueHtml = '';
      if (task.dueDate) {
        const badgeClass = isOverdueTask ? 'badge-due badge-overdue' : 'badge-due';
        const overdueText = isOverdueTask ? ' (Overdue)' : '';
        dueHtml = `<span class="badge ${badgeClass}"><i class="fas fa-calendar-alt"></i> ${formatDate(task.dueDate)}${overdueText}</span>`;
      }

      let reminderHtml = '';
      if (task.reminderTime) {
        reminderHtml = `<span class="badge badge-reminder"><i class="fas fa-bell"></i> ${formatTime(task.reminderTime)}</span>`;
      }

      li.innerHTML = `
        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
        <div class="task-content">
          <div class="task-text">${escapeHtml(task.text)}</div>
          <div class="task-meta">
            <span class="badge badge-${task.priority}"><i class="fas fa-flag"></i> ${priorityLabel}</span>
            <span class="badge badge-category"><i class="fas fa-tag"></i> ${categoryLabel}</span>
            ${dueHtml}
            ${reminderHtml}
          </div>
        </div>
        <div class="task-actions">
          <button class="task-action-btn remind" title="Set reminder"><i class="fas fa-bell"></i></button>
          <button class="task-action-btn edit" title="Edit task"><i class="fas fa-pen"></i></button>
          <button class="task-action-btn delete" title="Delete task"><i class="fas fa-trash-can"></i></button>
        </div>
      `;

      const checkbox = li.querySelector('.task-checkbox');
      checkbox.addEventListener('change', (e) => {
        e.stopPropagation();
        toggleTask(task.id);
      });

      const remindBtn = li.querySelector('.remind');
      remindBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setReminder(task.id);
      });

      const editBtn = li.querySelector('.edit');
      editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        editTask(task.id);
      });

      const deleteBtn = li.querySelector('.delete');
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        deleteTask(task.id);
      });

      li.addEventListener('dragstart', handleDragStart);
      li.addEventListener('dragenter', handleDragEnter);
      li.addEventListener('dragleave', handleDragLeave);
      li.addEventListener('dragover', handleDragOver);
      li.addEventListener('drop', handleDrop);
      li.addEventListener('dragend', handleDragEnd);

      taskList.appendChild(li);
    });

    updateFilterTabs();
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function updateFilterTabs() {
    filterTabs.forEach(tab => {
      tab.classList.toggle('active', tab.dataset.filter === currentFilter);
    });
  }

  function handleDragStart(e) {
    const li = e.target.closest('.task-item');
    if (!li) return;
    dragStartIndex = parseInt(li.dataset.index);
    li.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', '');
  }

  function handleDragEnter(e) {
    const li = e.target.closest('.task-item');
    if (!li || li.dataset.index == dragStartIndex) return;
    li.classList.add('drag-over');
  }

  function handleDragLeave(e) {
    const li = e.target.closest('.task-item');
    if (!li) return;
    li.classList.remove('drag-over');
  }

  function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }

  function handleDrop(e) {
    e.preventDefault();
    const li = e.target.closest('.task-item');
    if (!li) return;
    const dragEndIndex = parseInt(li.dataset.index);
    if (dragStartIndex === dragEndIndex) return;

    const filtered = getFilteredTasks();
    if (dragStartIndex < 0 || dragStartIndex >= filtered.length) return;
    if (dragEndIndex < 0 || dragEndIndex >= filtered.length) return;

    const draggedTask = filtered[dragStartIndex];
    const targetTask = filtered[dragEndIndex];

    const fromIdx = tasks.findIndex(t => t.id === draggedTask.id);
    const toIdx = tasks.findIndex(t => t.id === targetTask.id);

    if (fromIdx === -1 || toIdx === -1) return;

    tasks.splice(fromIdx, 1);
    tasks.splice(toIdx, 0, draggedTask);

    saveTasks();
    render();
  }

  function handleDragEnd(e) {
    const li = e.target.closest('.task-item');
    if (li) li.classList.remove('dragging');
    document.querySelectorAll('.task-item').forEach(el => el.classList.remove('drag-over'));
    dragStartIndex = null;
  }

  function setReminder(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    if (task.reminderTime) {
      task.reminderTime = '';
      task.reminderSent = false;
      saveTasks();
      render();
      return;
    }

    const time = prompt('Set reminder time (HH:MM, 24-hour format):', '09:00');
    if (!time) return;
    const parts = time.split(':');
    if (parts.length !== 2 || isNaN(parts[0]) || isNaN(parts[1]) ||
        parts[0] < 0 || parts[0] > 23 || parts[1] < 0 || parts[1] > 59) {
      alert('Please enter a valid time in HH:MM format (e.g. 14:30)');
      return;
    }
    task.reminderTime = time.padStart(5, '0');
    task.reminderSent = false;
    saveTasks();
    render();
  }

  function checkReminders() {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    tasks.forEach(task => {
      if (task.completed || task.reminderSent || !task.reminderTime) return;
      if (task.reminderTime === currentTime) {
        if (!task.dueDate || task.dueDate === today) {
          task.reminderSent = true;
          if (Notification.permission === 'granted') {
            new Notification('Task Reminder', {
              body: task.text,
              icon: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/svgs/solid/bell.svg'
            });
          }
          saveTasks();
        }
      }
    });
  }

  function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }

  function exportCSV() {
    if (tasks.length === 0) { alert('No tasks to export!'); return; }
    const headers = ['Task', 'Status', 'Priority', 'Category', 'Due Date', 'Reminder'];
    const rows = tasks.map(t => [
      `"${t.text.replace(/"/g, '""')}"`,
      t.completed ? 'Completed' : 'Active',
      t.priority,
      t.category,
      t.dueDate || '-',
      t.reminderTime ? t.reminderTime.slice(0, 5) : '-'
    ]);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const bom = '\uFEFF';
    const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `tasks-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  }

  function exportPDF() {
    if (tasks.length === 0) { alert('No tasks to export!'); return; }
    const total = tasks.length;
    const done = tasks.filter(t => t.completed).length;
    const pending = total - done;

    const buildHtml = () => `
      <html><head><meta charset="utf-8">
      <style>
        body { font-family: 'Inter', sans-serif; padding: 30px; color: #1a1a2e; }
        h1 { color: #5e4074; font-size: 22px; margin-bottom: 4px; }
        .sub { color: #6b5e7a; font-size: 13px; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; font-size: 13px; }
        th { background: #5e4074; color: #fff; padding: 10px 12px; text-align: left; }
        td { padding: 8px 12px; border-bottom: 1px solid #e4dde8; }
        tr:nth-child(even) td { background: #f7f5f2; }
        .footer { margin-top: 20px; font-size: 12px; color: #9a8ea6; text-align: center; }
      </style></head><body>
      <h1>My To-Do List</h1>
      <div class="sub">Total: ${total} | Completed: ${done} | Pending: ${pending}</div>
      <table><tr><th>Task</th><th>Status</th><th>Priority</th><th>Category</th><th>Due</th></tr>
      ${tasks.map(t => `<tr>
        <td>${escapeHtml(t.text)}</td>
        <td>${t.completed ? 'Done' : 'Active'}</td>
        <td>${t.priority.charAt(0).toUpperCase() + t.priority.slice(1)}</td>
        <td>${t.category.charAt(0).toUpperCase() + t.category.slice(1)}</td>
        <td>${t.dueDate || '-'}</td>
      </tr>`).join('')}
      </table>
      <div class="footer">Generated on ${new Date().toLocaleString()}</div>
    </body></html>`;

    if (window.html2pdf) {
      const element = document.createElement('div');
      element.innerHTML = buildHtml();
      document.body.appendChild(element);
      html2pdf().set({
        margin: 10, filename: `tasks-${new Date().toISOString().slice(0, 10)}.pdf`,
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { format: 'a4', orientation: 'portrait' }
      }).from(element).save().then(() => document.body.removeChild(element));
    } else {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
      script.onload = () => { exportPDF(); };
      script.onerror = () => {
        const blob = new Blob([buildHtml()], { type: 'text/html;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `tasks-${new Date().toISOString().slice(0, 10)}.html`;
        link.click();
        URL.revokeObjectURL(link.href);
      };
      document.head.appendChild(script);
    }
  }

  function showStats() {
    const total = tasks.length;
    const done = tasks.filter(t => t.completed).length;
    const active = total - done;
    const overdue = tasks.filter(t => !t.completed && isOverdue(t.dueDate)).length;
    const withReminder = tasks.filter(t => t.reminderTime).length;
    const completionRate = total ? Math.round((done / total) * 100) : 0;

    const priorities = ['high', 'medium', 'low'];
    const priorityCounts = priorities.map(p => ({
      label: p.charAt(0).toUpperCase() + p.slice(1),
      count: tasks.filter(t => t.priority === p).length,
      color: p === 'high' ? '#ef4444' : p === 'medium' ? '#f59e0b' : '#10b981'
    }));

    const categories = ['personal', 'work', 'study', 'other'];
    const categoryCounts = categories.map(c => ({
      label: c.charAt(0).toUpperCase() + c.slice(1),
      count: tasks.filter(t => t.category === c).length,
      color: '#5e4074'
    }));

    const maxPriority = Math.max(...priorityCounts.map(p => p.count), 1);
    const maxCategory = Math.max(...categoryCounts.map(c => c.count), 1);

    let html = `
      <div class="stats-grid">
        <div class="stats-card"><span class="stat-num">${total}</span><span class="stat-lbl">Total Tasks</span></div>
        <div class="stats-card"><span class="stat-num">${active}</span><span class="stat-lbl">Active</span></div>
        <div class="stats-card"><span class="stat-num">${done}</span><span class="stat-lbl">Completed</span></div>
        <div class="stats-card"><span class="stat-num">${completionRate}%</span><span class="stat-lbl">Completion Rate</span></div>
        <div class="stats-card"><span class="stat-num">${overdue}</span><span class="stat-lbl">Overdue</span></div>
        <div class="stats-card"><span class="stat-num">${withReminder}</span><span class="stat-lbl">With Reminder</span></div>
      </div>
      <div class="stats-section">
        <h3>By Priority</h3>
        <div class="stats-bar-group">
          ${priorityCounts.map(p => `
            <div class="stats-bar-row">
              <span class="stats-bar-label">${p.label}</span>
              <div class="stats-bar-track"><div class="stats-bar-fill" style="width:${(p.count / maxPriority) * 100}%;background:${p.color}"></div></div>
              <span class="stats-bar-count">${p.count}</span>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="stats-section">
        <h3>By Category</h3>
        <div class="stats-bar-group">
          ${categoryCounts.map(c => `
            <div class="stats-bar-row">
              <span class="stats-bar-label">${c.label}</span>
              <div class="stats-bar-track"><div class="stats-bar-fill" style="width:${(c.count / maxCategory) * 100}%;background:${c.color}"></div></div>
              <span class="stats-bar-count">${c.count}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    statsBody.innerHTML = html;
    statsModal.classList.add('active');
  }

  function loadTheme() {
    try {
      const saved = localStorage.getItem('todoAppTheme');
      if (saved === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
      } else {
        document.documentElement.removeAttribute('data-theme');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
      }
    } catch {
      themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }
  }

  function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('todoAppTheme', 'light');
      themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('todoAppTheme', 'dark');
      themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
  }

  addBtn.addEventListener('click', addTask);

  taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTask();
    }
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    render();
  });

  filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      currentFilter = tab.dataset.filter;
      render();
    });
  });

  themeToggle.addEventListener('click', toggleTheme);

  sortBtn.addEventListener('click', sortTasks);

  viewToggle.addEventListener('click', () => {
    viewMode = viewMode === 'list' ? 'grid' : 'list';
    render();
  });

  clearCompletedBtn.addEventListener('click', clearCompleted);

  deleteAllBtn.addEventListener('click', deleteAll);

  statsBtn.addEventListener('click', showStats);

  closeStatsBtn.addEventListener('click', () => statsModal.classList.remove('active'));

  statsModal.addEventListener('click', (e) => {
    if (e.target === statsModal) statsModal.classList.remove('active');
  });

  exportCsvBtn.addEventListener('click', exportCSV);

  exportPdfBtn.addEventListener('click', exportPDF);

  exportPrintBtn.addEventListener('click', () => window.print());

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') statsModal.classList.remove('active');
  });

  loadTheme();
  loadTasks();
  render();
  requestNotificationPermission();
  checkReminders();
  setInterval(checkReminders, 30000);

});
