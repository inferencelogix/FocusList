import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ReminderPicker from '../components/ReminderPicker';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function SettingsPage() {
  const { token, user, logout } = useAuth();
  const config = { headers: { Authorization: `Bearer ${token}` } };
  const [settings, setSettings] = useState({
    soonThreshold: 48,
    defaultReminderDate: '',
    defaultReminderTime: '09:00',
    emailNotifications: true,
    defaultPriority: 'medium',
    defaultCategory: 'personal'
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    axios.get(`${API}/settings`, config).then(res => {
      const s = res.data;
      setSettings({
        soonThreshold: s.soonThreshold ?? 48,
        defaultReminderDate: s.defaultReminderDate || '',
        defaultReminderTime: s.defaultReminderTime || '09:00',
        emailNotifications: s.emailNotifications ?? true,
        defaultPriority: s.defaultPriority || 'medium',
        defaultCategory: s.defaultCategory || 'personal'
      });
    }).catch(() => {});
  }, [token]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API}/settings`, settings, config);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-left">
          <i className="fas fa-cog header-icon"></i>
          <h1>Settings</h1>
        </div>
        <div className="header-right">
          <Link to="/todo" className="icon-btn" title="Back to Tasks">
            <i className="fas fa-arrow-left"></i>
          </Link>
        </div>
      </header>
      <main className="main-card">
        <form onSubmit={handleSave}>
          <div className="settings-section">
            <h2><i className="fas fa-bell"></i> Reminders</h2>
            <p className="settings-desc">Set when you want to be reminded. You can also change this per task when adding or editing.</p>
            <div className="settings-row settings-row-block">
              <div className="settings-label-group">
                <label>Default reminder date & time</label>
                <small>Pre-fills new tasks. Pick any date and time, or use quick presets below.</small>
              </div>
              <ReminderPicker
                reminderDate={settings.defaultReminderDate}
                reminderTime={settings.defaultReminderTime}
                onDateChange={v => setSettings({ ...settings, defaultReminderDate: v })}
                onTimeChange={v => setSettings({ ...settings, defaultReminderTime: v })}
              />
            </div>
            <div className="settings-row">
              <div className="settings-label-group">
                <label>Warn me when a task is almost due</label>
                <small>A "Soon" tag appears on tasks before their due date.</small>
              </div>
              <select
                value={settings.soonThreshold}
                onChange={e => setSettings({ ...settings, soonThreshold: Number(e.target.value) })}
              >
                <option value={6}>6 hours before</option>
                <option value={12}>12 hours before</option>
                <option value={24}>1 day before</option>
                <option value={48}>2 days before</option>
                <option value={72}>3 days before</option>
                <option value={168}>1 week before</option>
              </select>
            </div>
            <div className="settings-row">
              <div className="settings-label-group">
                <label>Email me reminders</label>
                <small>Get an email when a task reminder is due.</small>
              </div>
              <label className="switch">
                <input
                  type="checkbox"
                  checked={settings.emailNotifications}
                  onChange={e => setSettings({ ...settings, emailNotifications: e.target.checked })}
                />
                <span className="switch-slider"></span>
              </label>
            </div>
          </div>

          <div className="settings-section">
            <h2><i className="fas fa-tasks"></i> New Task Defaults</h2>
            <p className="settings-desc">These values are pre-selected every time you add a task.</p>
            <div className="settings-row">
              <div className="settings-label-group">
                <label>Priority</label>
                <small>How important new tasks are by default.</small>
              </div>
              <select
                value={settings.defaultPriority}
                onChange={e => setSettings({ ...settings, defaultPriority: e.target.value })}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="settings-row">
              <div className="settings-label-group">
                <label>Category</label>
                <small>Which group new tasks belong to.</small>
              </div>
              <select
                value={settings.defaultCategory}
                onChange={e => setSettings({ ...settings, defaultCategory: e.target.value })}
              >
                <option value="personal">Personal</option>
                <option value="work">Work</option>
                <option value="study">Study</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="settings-actions">
            <button type="submit" className="btn-primary">
              <i className="fas fa-save"></i> {saved ? 'Saved!' : 'Save Settings'}
            </button>
          </div>
        </form>

        <div className="settings-logout">
          <div className="logout-card">
            <div className="logout-user">
              <span className="logout-avatar">{user?.name?.[0]?.toUpperCase()}</span>
              <div>
                <p className="logout-name">{user?.name}</p>
                <p className="logout-email">{user?.email}</p>
              </div>
            </div>
            <button type="button" className="logout-btn" onClick={logout}>
              <i className="fas fa-sign-out-alt"></i>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
