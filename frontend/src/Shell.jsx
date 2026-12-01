import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';

export default function Shell({ path, page, children }) {
  const [isDark, setIsDark] = useState(false);
  const mainRef = useRef(null);
  const headingRef = useRef(null);
  const previousPath = useRef(path);
  const { title, eyebrow, description } = page;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${title} | Clinic4 patient preview`;

    return () => {
      document.title = previousTitle;
    };
  }, [title]);

  useEffect(() => {
    if (previousPath.current !== path) {
      previousPath.current = path;
      headingRef.current.focus();
    }
  }, [path]);

  function skipToMain(event) {
    event.preventDefault();
    mainRef.current.focus();
  }

  return (
    <div className="shell" data-theme={isDark ? 'dark' : 'light'}>
      <a className="skip-link" href="#main-content" onClick={skipToMain}>Skip to main content</a>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" to="/">
            <span className="brand-mark" aria-hidden="true">+</span>
            <span>Clinic4 <span className="brand-label">Patient preview</span></span>
          </Link>
          <nav className="site-nav" aria-label="Patient navigation">
            <Link to="/" aria-current={path === '/' ? 'page' : undefined}>Book a visit</Link>
            <Link to="/reschedule" aria-current={path === '/reschedule' ? 'page' : undefined}>
              Reschedule
            </Link>
          </nav>
          <button
            className="action theme-toggle"
            type="button"
            aria-pressed={isDark}
            onClick={() => setIsDark((current) => !current)}
          >
            Dark mode
          </button>
        </div>
      </header>
      <main className="container main-content" id="main-content" ref={mainRef} tabIndex={-1}>
        <div className="hero">
          <p className="eyebrow">{eyebrow}</p>
          <h1 key={path} ref={headingRef} tabIndex={-1}>{title}</h1>
          <p className="hero-description">{description}</p>
        </div>
        {children}
      </main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <p>Clinic4 · Patient preview</p>
          <p>Synthetic data only. Not for patient care.</p>
        </div>
      </footer>
    </div>
  );
}
