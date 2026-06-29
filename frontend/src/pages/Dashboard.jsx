import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement } from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { CATEGORY_COLORS, CATEGORY_LABELS } from '../constants/categories';
import { isTaskOverdue } from '../utils/reminder';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement);

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const CATEGORIES = ['personal', 'work', 'study', 'other'];

export default function Dashboard() {
  const { token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const config = { headers: { Authorization: `Bearer ${token}` } };

  useEffect(() => {
    axios.get(`${API}/tasks`, config).then(res => setTasks(res.data)).catch(() => {});
  }, [token]);

  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  const active = total - done;
  const rate = total ? Math.round((done / total) * 100) : 0;
  const overdue = tasks.filter(t => isTaskOverdue(t)).length;
  const reminders = tasks.filter(t => t.reminderTime).length;

  const priorityCounts = ['high', 'medium', 'low'].map(p => tasks.filter(t => t.priority === p).length);
  const categoryCounts = CATEGORIES.map(c => tasks.filter(t => t.category === c).length);
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weekData = weekDays.map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return tasks.filter(t => t.createdAt && t.createdAt.slice(0, 10) === ds).length;
  });

  const doughnutData = {
    labels: ['Active', 'Completed'],
    datasets: [{ data: [active, done], backgroundColor: ['#f59e0b', '#10b981'], borderWidth: 0 }]
  };

  const barData = {
    labels: ['High', 'Medium', 'Low'],
    datasets: [{ label: 'Tasks', data: priorityCounts, backgroundColor: ['#ef4444', '#f59e0b', '#10b981'], borderRadius: 6 }]
  };

  const categoryBarData = {
    labels: CATEGORIES.map(c => CATEGORY_LABELS[c]),
    datasets: [{
      label: 'Tasks',
      data: categoryCounts,
      backgroundColor: CATEGORIES.map(c => CATEGORY_COLORS[c]),
      borderRadius: 6
    }]
  };

  const categoryDoughnutData = {
    labels: CATEGORIES.map(c => CATEGORY_LABELS[c]),
    datasets: [{
      data: categoryCounts,
      backgroundColor: CATEGORIES.map(c => CATEGORY_COLORS[c]),
      borderWidth: 0
    }]
  };

  const lineData = {
    labels: weekDays,
    datasets: [{ label: 'Tasks Created', data: weekData, borderColor: '#5e4074', backgroundColor: 'rgba(94, 64, 116, 0.1)', fill: true, tension: 0.4, pointBackgroundColor: '#5e4074' }]
  };

  const options = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, padding: 12 } } } };

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <i className="fas fa-chart-bar header-icon"></i>
          <h1>Dashboard</h1>
        </div>
        <div className="header-right">
          <Link to="/todo" className="icon-btn" title="Tasks"><i className="fas fa-list-check"></i></Link>
        </div>
      </header>
      <main className="main-card">
        <div className="stats-grid" style={{ marginBottom: 24 }}>
          {[
            { num: total, label: 'Total Tasks' },
            { num: active, label: 'Active' },
            { num: done, label: 'Completed' },
            { num: `${rate}%`, label: 'Completion Rate' },
            { num: overdue, label: 'Overdue' },
            { num: reminders, label: 'Reminders' }
          ].map(s => (
            <div key={s.label} className="stats-card">
              <span className="stat-num">{s.num}</span>
              <span className="stat-lbl">{s.label}</span>
            </div>
          ))}
        </div>
        <div className="dashboard-grid">
          <div className="dashboard-card">
            <h3>Completion</h3>
            <div className="chart-wrapper"><Doughnut data={doughnutData} options={options} /></div>
          </div>
          <div className="dashboard-card">
            <h3>By Priority</h3>
            <div className="chart-wrapper"><Bar data={barData} options={options} /></div>
          </div>
          <div className="dashboard-card">
            <h3>By Category</h3>
            <div className="chart-wrapper"><Bar data={categoryBarData} options={options} /></div>
          </div>
          <div className="dashboard-card">
            <h3>Category Split</h3>
            <div className="chart-wrapper"><Doughnut data={categoryDoughnutData} options={options} /></div>
          </div>
          <div className="dashboard-card full-width">
            <h3>Weekly Trend</h3>
            <div className="chart-wrapper" style={{ height: 200 }}><Line data={lineData} options={options} /></div>
          </div>
          <div className="dashboard-card full-width">
            <h3>Category Breakdown</h3>
            <div className="category-legend">
              {CATEGORIES.map(c => (
                <span key={c} className="category-legend-item">
                  <span className="category-dot" style={{ background: CATEGORY_COLORS[c] }} />
                  {CATEGORY_LABELS[c]}
                </span>
              ))}
            </div>
            <div className="stats-bar-group" style={{ padding: '8px 0' }}>
              {CATEGORIES.map(c => {
                const count = tasks.filter(t => t.category === c).length;
                const max = Math.max(...categoryCounts, 1);
                return (
                  <div key={c} className="stats-bar-row">
                    <span className="stats-bar-label category-label-colored">
                      <span className="category-dot" style={{ background: CATEGORY_COLORS[c] }} />
                      {CATEGORY_LABELS[c]}
                    </span>
                    <div className="stats-bar-track"><div className="stats-bar-fill" style={{ width: `${(count / max) * 100}%`, background: CATEGORY_COLORS[c] }}></div></div>
                    <span className="stats-bar-count">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
