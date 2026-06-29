import { Link } from 'react-router-dom';

export default function Header({ dark, setDark }) {
  return (
    <header className="header">
      <div className="header-left">
        <i className="fas fa-check-circle header-icon"></i>
        <h1>FocusList</h1>
      </div>
      <div className="header-right">
        <Link to="/dashboard" className="icon-btn" title="Dashboard">
          <i className="fas fa-chart-bar"></i>
        </Link>
        <Link to="/settings" className="icon-btn" title="Settings">
          <i className="fas fa-cog"></i>
        </Link>
        <button className="icon-btn" onClick={() => setDark(!dark)} title="Toggle theme">
          <i className={`fas fa-${dark ? 'sun' : 'moon'}`}></i>
        </button>
      </div>
    </header>
  );
}
