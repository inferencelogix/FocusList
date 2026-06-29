import { isTaskOverdue } from '../utils/reminder';

export default function StatsModal({ tasks, onClose }) {
  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  const active = total - done;
  const overdue = tasks.filter(t => isTaskOverdue(t)).length;
  const withReminder = tasks.filter(t => t.reminderTime).length;
  const rate = total ? Math.round((done / total) * 100) : 0;

  const priorities = ['high', 'medium', 'low'];
  const pMax = Math.max(...priorities.map(p => tasks.filter(t => t.priority === p).length), 1);
  const categories = ['personal', 'work', 'study', 'other'];
  const cMax = Math.max(...categories.map(c => tasks.filter(t => t.category === c).length), 1);

  const barColors = { high: '#ef4444', medium: '#f59e0b', low: '#10b981' };

  return (
    <div className="modal-overlay active" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        <div className="modal-header">
          <h2><i className="fas fa-chart-pie"></i> Task Statistics</h2>
          <button className="icon-btn" onClick={onClose}><i className="fas fa-times"></i></button>
        </div>
        <div className="modal-body">
          <div className="stats-grid">
            {[
              { num: total, label: 'Total Tasks' },
              { num: active, label: 'Active' },
              { num: done, label: 'Completed' },
              { num: `${rate}%`, label: 'Rate' },
              { num: overdue, label: 'Overdue' },
              { num: withReminder, label: 'Reminders' }
            ].map(s => (
              <div key={s.label} className="stats-card">
                <span className="stat-num">{s.num}</span>
                <span className="stat-lbl">{s.label}</span>
              </div>
            ))}
          </div>
          <div className="stats-section">
            <h3>By Priority</h3>
            <div className="stats-bar-group">
              {priorities.map(p => {
                const count = tasks.filter(t => t.priority === p).length;
                return (
                  <div key={p} className="stats-bar-row">
                    <span className="stats-bar-label">{p.charAt(0).toUpperCase() + p.slice(1)}</span>
                    <div className="stats-bar-track"><div className="stats-bar-fill" style={{ width: `${(count / pMax) * 100}%`, background: barColors[p] }}></div></div>
                    <span className="stats-bar-count">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="stats-section">
            <h3>By Category</h3>
            <div className="stats-bar-group">
              {categories.map(c => {
                const count = tasks.filter(t => t.category === c).length;
                return (
                  <div key={c} className="stats-bar-row">
                    <span className="stats-bar-label">{c.charAt(0).toUpperCase() + c.slice(1)}</span>
                    <div className="stats-bar-track"><div className="stats-bar-fill" style={{ width: `${(count / cMax) * 100}%`, background: '#5e4074' }}></div></div>
                    <span className="stats-bar-count">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
