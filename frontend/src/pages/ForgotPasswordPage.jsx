import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await axios.post(`${API}/auth/forgot-password`, { email });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  if (sent) {
    return (
      <div className="auth-wrapper">
        <div className="auth-card" style={{ maxWidth: 420, textAlign: 'center', padding: 48 }}>
          <div style={{ fontSize: 48, color: 'var(--success)', marginBottom: 16 }}>
            <i className="fas fa-envelope"></i>
          </div>
          <h2 style={{ marginBottom: 8 }}>Check Your Email</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
            We sent a password reset link to <strong>{email}</strong>
          </p>
          <Link to="/auth" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-flex' }}>
            <i className="fas fa-arrow-left"></i> Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card" style={{ maxWidth: 420 }}>
        <div className="auth-header">
          <div className="auth-icon"><i className="fas fa-key"></i></div>
          <h1>Forgot Password</h1>
          <p>Enter your email and we'll send you a reset link</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <div className="form-input-wrapper">
              <i className="fas fa-envelope"></i>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
          </div>
          {error && <p className="auth-error">{error}</p>}
          <button type="submit" className="btn-primary btn-full">
            <i className="fas fa-paper-plane"></i> Send Reset Link
          </button>
        </form>
        <p className="auth-toggle" style={{ marginTop: 20 }}>
          Remember your password? <Link to="/auth" className="link-btn" style={{ textDecoration: 'none' }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}
