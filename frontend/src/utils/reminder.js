export const formatDateShort = (d) => {
  if (!d) return '';
  return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const formatTimeShort = (time) => {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

export const getDueDateTime = (task) => {
  if (!task?.dueDate) return null;
  const time = task.dueTime || '23:59';
  return new Date(`${task.dueDate}T${time}`);
};

export const formatDue = (task) => {
  if (!task?.dueDate) return '';
  const datePart = formatDateShort(task.dueDate);
  if (task.dueTime) return `${datePart} ${formatTimeShort(task.dueTime)}`;
  return datePart;
};

export const isTaskOverdue = (task) => {
  if (!task?.dueDate || task.completed) return false;
  const due = getDueDateTime(task);
  return due ? due < new Date() : false;
};

export const isTaskDueSoon = (task, soonThresholdHours = 48) => {
  if (!task?.dueDate || task.completed || isTaskOverdue(task)) return false;
  const due = getDueDateTime(task);
  if (!due) return false;
  const diff = due - new Date();
  return diff >= 0 && diff <= soonThresholdHours * 3600000;
};

export const formatReminder = (task) => {
  if (!task?.reminderTime) return '';
  const date = task.reminderDate || task.dueDate;
  if (date) return `${formatDateShort(date)} ${formatTimeShort(task.reminderTime)}`;
  return formatTimeShort(task.reminderTime);
};

export const toReminderDateTime = (reminderDate, reminderTime) => {
  if (!reminderDate && !reminderTime) return '';
  if (reminderDate && reminderTime) return `${reminderDate}T${reminderTime}`;
  if (reminderDate) return `${reminderDate}T09:00`;
  return '';
};

export const fromReminderDateTime = (value) => ({
  reminderDate: value ? value.slice(0, 10) : '',
  reminderTime: value ? value.slice(11, 16) : ''
});
