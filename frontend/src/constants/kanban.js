export const DEFAULT_KANBAN_COLUMNS = [
  { id: 'todo', label: 'Todo', color: '#6366f1', isDone: false, isFixed: true },
  { id: 'inprogress', label: 'In Progress', color: '#f59e0b', isDone: false, isFixed: true },
  { id: 'done', label: 'Done', color: '#10b981', isDone: true, isFixed: true }
];

export const FIXED_COLUMN_IDS = ['todo', 'inprogress', 'done'];

export const COLUMN_COLORS = ['#ec4899', '#8b5cf6', '#06b6d4', '#ef4444', '#64748b', '#f97316', '#14b8a6'];

export const isFixedColumn = (id) => FIXED_COLUMN_IDS.includes(id);

export const slugify = (text) =>
  text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'column';

export const newColumnId = (label) => `${slugify(label)}-${Date.now().toString(36)}`;

export const nextColumnColor = (customCount) => COLUMN_COLORS[customCount % COLUMN_COLORS.length];

/** Only user-added columns (stored in DB) */
export const extractCustomColumns = (columns = []) =>
  columns.filter(c => c && !isFixedColumn(c.id));

/** Fixed first, then custom after Done */
export const mergeKanbanColumns = (custom = []) => [
  ...DEFAULT_KANBAN_COLUMNS,
  ...extractCustomColumns(custom)
];

/** Read custom columns from API (supports legacy kanbanColumns field) */
export const parseCustomColumnsFromSettings = (settings) => {
  if (settings?.customKanbanColumns?.length) return extractCustomColumns(settings.customKanbanColumns);
  if (settings?.kanbanColumns?.length) return extractCustomColumns(settings.kanbanColumns);
  return [];
};
