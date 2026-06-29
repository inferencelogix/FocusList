import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) return setError('Passwords do not match');
    try {
      await axios.post(`${API}/auth/reset-password/${token}`, { password });
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  if (done) {
    return (
      <div className="auth-wrapper">
        <div className="auth-card" style={{ maxWidth: 420, textAlign: 'center', padding: 48 }}>
          <div style={{ fontSize: 48, color: 'var(--success)', marginBottom: 16 }}>
            <i className="fas fa-check-circle"></i>
          </div>
          <h2 style={{ marginBottom: 8 }}>Password Reset!</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
            Your password has been updated successfully
          </p>
          <Link to="/auth" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-flex' }}>
            <i className="fas fa-sign-in-alt"></i> Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card" style={{ maxWidth: 420 }}>
        <div className="auth-header">
          <div className="auth-icon"><i className="fas fa-lock"></i></div>
          <h1>Reset Password</h1>
          <p>Enter your new password</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>New Password</label>
            <div className="form-input-wrapper">
              <i className="fas fa-lock"></i>
              <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 characters" minLength={6} required />
              <button type="button" className="input-icon-btn" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>
                <i className={`fas fa-eye${showPassword ? '-slash' : ''}`}></i>
              </button>
            </div>
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <div className="form-input-wrapper">
              <i className="fas fa-check"></i>
              <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Repeat password" minLength={6} required />
            </div>
          </div>
          {error && <p className="auth-error">{error}</p>}
          <button type="submit" className="btn-primary btn-full">
            <i className="fas fa-save"></i> Reset Password
          </button>
        </form>
      </div>
    </div>
  );
}
