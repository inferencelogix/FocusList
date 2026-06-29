import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

function AnimatedCounter({ end, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        let start = 0;
        const duration = 1500;
        const step = (ts) => {
          if (!start) start = ts;
          const progress = Math.min((ts - start) / duration, 1);
          setCount(Math.floor(progress * end));
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        observer.unobserve(el);
      }
    }, { threshold: 0.5 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [end]);

  return <span ref={ref}>{count}{suffix}</span>;
}

const features = [
  { icon: 'fa-solid fa-list-check', color: '#5e4074', bg: 'rgba(94,64,116,0.12)', title: 'Task Management', desc: 'Create, organize, and prioritize tasks with drag-and-drop. Sort by priority, category, or status.' },
  { icon: 'fa-solid fa-bell', color: '#10b981', bg: 'rgba(16,185,129,0.12)', title: 'Smart Reminders', desc: 'Set due dates and times with configurable "Soon" alerts and email reminders before deadlines.' },
  { icon: 'fa-solid fa-chart-pie', color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', title: 'Analytics', desc: 'Track completion rates, priority distribution, and weekly trends with beautiful charts.' },
  { icon: 'fa-solid fa-bolt', color: '#6366f1', bg: 'rgba(99,102,241,0.12)', title: 'Real-time Sync', desc: 'Changes sync instantly across all devices via WebSocket. Always stay in sync.' },
  { icon: 'fa-solid fa-columns', color: '#ec4899', bg: 'rgba(236,72,153,0.12)', title: 'Custom Kanban', desc: 'Visualize workflow and add your own columns after Done — Marketing, Review, anything you need.' },
  { icon: 'fa-solid fa-palette', color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)', title: 'Dark Mode', desc: 'Switch between light and dark themes. Easy on the eyes, day or night.' }
];

const steps = [
  { num: '01', icon: 'fa-solid fa-user-plus', title: 'Create your account', desc: 'Sign up free in seconds — no credit card, no hassle.' },
  { num: '02', icon: 'fa-solid fa-pen-to-square', title: 'Add your tasks', desc: 'Capture todos with priority, category, due date & time, and reminders.' },
  { num: '03', icon: 'fa-solid fa-circle-check', title: 'Get things done', desc: 'Drag across your board, track progress, and hit every deadline.' }
];

export default function LandingPage() {
  useScrollReveal();

  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="landing-header-inner">
          <Link to="/" className="landing-logo">
            <img src="/logo.svg" alt="FocusList" width="32" height="32" />
            <span>FocusList</span>
          </Link>
          <nav className="landing-nav">
            <a href="#features">Features</a>
            <Link to="/auth" className="landing-btn landing-btn-outline">Sign In</Link>
            <Link to="/auth" className="landing-btn landing-btn-primary">Get Started</Link>
          </nav>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-bg">
          <div className="landing-hero-shape landing-hero-shape-1"></div>
          <div className="landing-hero-shape landing-hero-shape-2"></div>
          <div className="landing-hero-shape landing-hero-shape-3"></div>
        </div>
        <div className="landing-hero-content">
          <span className="landing-hero-badge">
            <i className="fa-solid fa-sparkles"></i> Your all-in-one productivity workspace
          </span>
          <h1>Organize your life,<br /><span className="landing-hero-gradient">one task at a time</span></h1>
          <p>The smart to-do app that helps you manage tasks, set priorities, track progress with Kanban boards, and never miss a deadline.</p>
          <div className="landing-hero-actions">
            <Link to="/auth" className="landing-btn landing-btn-primary landing-btn-lg">
              <i className="fa-solid fa-rocket"></i> Get Started Free
            </Link>
            <a href="#features" className="landing-btn landing-btn-outline landing-btn-lg">
              <i className="fa-solid fa-play-circle"></i> See Features
            </a>
          </div>
          <div className="landing-hero-trust">
            <i className="fa-solid fa-circle-check"></i> No credit card required
            <span className="landing-hero-trust-dot">•</span>
            <i className="fa-solid fa-circle-check"></i> Free forever
            <span className="landing-hero-trust-dot">•</span>
            <i className="fa-solid fa-circle-check"></i> Real-time sync
          </div>

          <div className="landing-hero-preview reveal">
            <div className="landing-preview-bar">
              <span className="landing-preview-dot" style={{ background: '#ff5f57' }}></span>
              <span className="landing-preview-dot" style={{ background: '#febc2e' }}></span>
              <span className="landing-preview-dot" style={{ background: '#28c840' }}></span>
              <span className="landing-preview-title">FocusList — My Board</span>
            </div>
            <div className="landing-preview-board">
              {[
                { name: 'Todo', color: '#6366f1', cards: [{ t: 'Design new logo', p: 'High', pc: '#ef4444' }, { t: 'Write blog post', p: 'Med', pc: '#f59e0b' }] },
                { name: 'In Progress', color: '#f59e0b', cards: [{ t: 'Build landing page', p: 'High', pc: '#ef4444' }] },
                { name: 'Done', color: '#10b981', cards: [{ t: 'Team standup', p: 'Low', pc: '#10b981' }] }
              ].map(col => (
                <div key={col.name} className="landing-preview-col">
                  <div className="landing-preview-col-head">
                    <span className="landing-preview-col-dot" style={{ background: col.color }}></span>
                    {col.name}
                  </div>
                  {col.cards.map((c, i) => (
                    <div key={i} className="landing-preview-card" style={{ borderLeftColor: col.color }}>
                      <span className="landing-preview-tag" style={{ color: c.pc, background: `${c.pc}1f` }}>{c.p}</span>
                      <span className="landing-preview-card-text">{c.t}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="landing-hero-stats">
            <div className="landing-hero-stat">
              <span className="landing-hero-stat-num"><AnimatedCounter end={100} suffix="%" /></span>
              <span className="landing-hero-stat-lbl">Free to Use</span>
            </div>
            <div className="landing-hero-stat">
              <span className="landing-hero-stat-num"><AnimatedCounter end={6} suffix="+" /></span>
              <span className="landing-hero-stat-lbl">Powerful Features</span>
            </div>
            <div className="landing-hero-stat">
              <span className="landing-hero-stat-num"><AnimatedCounter end={3} /></span>
              <span className="landing-hero-stat-lbl">View Modes</span>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="landing-features">
        <div className="landing-features-inner">
          <h2 className="landing-section-title reveal">Everything You Need to Stay Productive</h2>
          <p className="landing-section-sub reveal">Powerful features designed to help you manage tasks effortlessly</p>
          <div className="landing-features-grid">
            {features.map((f, i) => (
              <div key={i} className="landing-feature-card reveal" style={{ transitionDelay: `${i * 0.1}s` }}>
                <div className="landing-feature-icon" style={{ background: f.bg, color: f.color }}>
                  <i className={f.icon}></i>
                </div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-steps">
        <div className="landing-steps-inner">
          <h2 className="landing-section-title reveal">Get Started in 3 Simple Steps</h2>
          <p className="landing-section-sub reveal">From sign-up to done in minutes</p>
          <div className="landing-steps-grid">
            {steps.map((s, i) => (
              <div key={i} className="landing-step reveal" style={{ transitionDelay: `${i * 0.12}s` }}>
                <span className="landing-step-num">{s.num}</span>
                <div className="landing-step-icon"><i className={s.icon}></i></div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-cta reveal">
        <div className="landing-cta-inner">
          <h2>Ready to Take Control of Your Tasks?</h2>
          <p>Join thousands of productive people using FocusList. Start organizing your life today.</p>
          <Link to="/auth" className="landing-btn landing-btn-primary landing-btn-lg">
            <i className="fa-solid fa-rocket"></i> Get Started Now
          </Link>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="landing-footer-brand">
            <img src="/logo.svg" alt="FocusList" width="24" height="24" />
            <span>FocusList</span>
          </div>
          <p className="landing-footer-text">Built with the MERN Stack. &copy; {new Date().getFullYear()} FocusList.</p>
        </div>
      </footer>
    </div>
  );
}
