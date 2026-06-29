import { formatDue, formatReminder } from '../utils/reminder';

export default function ExportButtons({ tasks }) {
  const exportCSV = () => {
    if (!tasks.length) return alert('No tasks to export!');
    const headers = ['Task', 'Status', 'Priority', 'Category', 'Due', 'Reminder'];
    const rows = tasks.map(t => [`"${t.text.replace(/"/g, '""')}"`, t.completed ? 'Completed' : 'Active', t.priority, t.category, formatDue(t) || '-', formatReminder(t) || '-']);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `tasks-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const exportPDF = () => {
    if (!tasks.length) return alert('No tasks to export!');
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
      body { font-family: 'Inter', sans-serif; padding: 30px; color: #1a1a2e; }
      h1 { color: #5e4074; } table { width: 100%; border-collapse: collapse; }
      th { background: #5e4074; color: #fff; padding: 10px; text-align: left; }
      td { padding: 8px 10px; border-bottom: 1px solid #e4dde8; }
      tr:nth-child(even) { background: #f7f5f2; }
      .footer { margin-top: 20px; font-size: 12px; color: #999; text-align: center; }
    </style></head><body>
      <h1>My To-Do List</h1>
      <p>Total: ${tasks.length} | Completed: ${tasks.filter(t => t.completed).length} | Pending: ${tasks.filter(t => !t.completed).length}</p>
      <table><tr><th>Task</th><th>Status</th><th>Priority</th><th>Category</th><th>Due</th></tr>
      ${tasks.map(t => `<tr><td>${t.text}</td><td>${t.completed ? 'Done' : 'Active'}</td><td>${t.priority}</td><td>${t.category}</td><td>${formatDue(t) || '-'}</td></tr>`).join('')}
      </table>
      <div class="footer">Generated on ${new Date().toLocaleString()}</div>
    </body></html>`;
    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
    w.print();
  };

  return (
    <div className="export-actions">
      <button className="btn-secondary" onClick={exportCSV}><i className="fas fa-file-csv"></i> CSV</button>
      <button className="btn-secondary" onClick={exportPDF}><i className="fas fa-file-pdf"></i> PDF</button>
      <button className="btn-secondary" onClick={() => window.print()}><i className="fas fa-print"></i> Print</button>
    </div>
  );
}
