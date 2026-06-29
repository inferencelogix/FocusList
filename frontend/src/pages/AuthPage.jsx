import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, signup } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await signup(name, email, password);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-container">
        <div className="auth-left">
          <Link to="/" className="auth-back-link">
            <i className="fas fa-arrow-left"></i> Back to Home
          </Link>
          <div className="auth-left-content">
            <div className="auth-left-icon">
              <i className="fas fa-check-circle"></i>
            </div>
            <h2>FocusList</h2>
            <p>Stay organized, stay productive. Your tasks, your way.</p>
            <div className="auth-benefits">
              <div className="auth-benefit">
                <i className="fas fa-check"></i>
                <span>Real-time task sync</span>
              </div>
              <div className="auth-benefit">
                <i className="fas fa-check"></i>
                <span>Smart email reminders</span>
              </div>
              <div className="auth-benefit">
                <i className="fas fa-check"></i>
                <span>Analytics & insights</span>
              </div>
              <div className="auth-benefit">
                <i className="fas fa-check"></i>
                <span>Dark mode support</span>
              </div>
            </div>
          </div>
        </div>
        <div className="auth-right">
          <div className="auth-card-alt">
            <div className="auth-card-header">
              <h1>{isLogin ? 'Welcome Back' : 'Create Account'}</h1>
              <p>{isLogin ? 'Sign in to continue to FocusList' : 'Start organizing your tasks today'}</p>
            </div>
            <form onSubmit={handleSubmit}>
              {!isLogin && (
                <div className="form-group">
                  <label>Full Name</label>
                  <div className="form-input-wrapper">
                    <i className="fas fa-user"></i>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" required />
                  </div>
                </div>
              )}
              <div className="form-group">
                <label>Email Address</label>
                <div className="form-input-wrapper">
                  <i className="fas fa-envelope"></i>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
                </div>
              </div>
              <div className="form-group">
                <label>Password</label>
                <div className="form-input-wrapper">
                  <i className="fas fa-lock"></i>
                  <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 characters" minLength={6} required />
                  <button type="button" className="input-icon-btn" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>
                    <i className={`fas fa-eye${showPassword ? '-slash' : ''}`}></i>
                  </button>
                </div>
                {isLogin && (
                  <Link to="/forgot-password" className="forgot-link">Forgot Password?</Link>
                )}
              </div>
              {error && <p className="auth-error">{error}</p>}
              <button type="submit" className="btn-primary btn-full">
                <i className={`fas fa-${isLogin ? 'sign-in-alt' : 'user-plus'}`}></i>
                {isLogin ? 'Sign In' : 'Create Account'}
              </button>
            </form>
            <p className="auth-toggle">
              {isLogin ? "Don't have an account?" : "Already have an account?"}
              <button className="link-btn" onClick={() => { setIsLogin(!isLogin); setError(''); }}>
                {isLogin ? 'Sign Up' : 'Sign In'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
