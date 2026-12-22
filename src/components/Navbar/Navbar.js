import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Logo from '../Logo';
import PageIcon from '../PageIcon';
import { useHome, WEB_APP_URL } from '../../hooks/home';
import { canRemember } from '../../hooks/consent';
import './Navbar.css';

// Real pages (crawlable URLs), next to the in-page section links.
const ATLAS_LINK = { to: '/atlas', label: 'Atlas' };
const ROUTE_LINKS = [
  { to: '/brands', label: 'For brands' },
  { to: '/creators', label: 'For creators' }
];
// the Platform menu: every product page, with a one-line summary
const PLATFORM = [
  { to: '/platform/briefs', label: 'Briefs', note: 'Brief creators on your own products' },
  { to: '/platform/product-seeding', label: 'Product seeding', note: 'Ship samples as ₹0 Shopify orders' },
  { to: '/platform/attribution', label: 'Attribution', note: 'See which creator drove each order' },
  { to: '/platform/creator-intelligence', label: 'Creator intelligence', note: 'Niche, language and engagement per creator' },
  { to: '/platform/partnership-ads', label: 'Partnership ads', note: 'Run creator posts as Meta ads' },
  { to: '/find-creators', label: 'Find creators', note: 'Browse opted-in creators by niche' },
  { to: '/creator-audit', label: 'Creator audit', note: 'Free engagement-rate check' }
];

// minimal: landing pages (/brands, /creators…) drop the home page's section links and use
// the page's own CTA, so Instagram bio traffic sees one path forward.
const Navbar = ({ minimal = false, cta = { label: 'Open TrendBag', href: WEB_APP_URL } }) => {
  const home = useHome();
  const NAV_ITEMS = minimal
    ? [{ id: 'contact', label: 'Contact' }]
    : [
        ...(home?.theme ? [{ id: 'theme', label: 'Theme' }] : []),
        { id: 'looks', label: 'Looks' }
      ];
  const [activeSection, setActiveSection] = useState('');
  const [theme, setTheme] = useState('dark');
  const [menuOpen, setMenuOpen] = useState(false);
  const [platformOpen, setPlatformOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // index.html already applied the theme before first paint; this only syncs
  // the toggle's own state to whatever it picked.
  useEffect(() => {
    setTheme(document.documentElement.getAttribute('data-theme') || 'dark');
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (canRemember()) localStorage.setItem('theme', next);
    document.documentElement.setAttribute('data-theme', next);
  };

  // Escape closes the mobile menu and the Platform menu.
  useEffect(() => {
    if (!menuOpen && !platformOpen) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      setPlatformOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen, platformOpen]);

  // a new page closes both menus
  useEffect(() => {
    setMenuOpen(false);
    setPlatformOpen(false);
  }, [location.pathname]);

  const routeLink = (l) => (
    <Link
      key={l.to}
      to={l.to}
      onClick={() => setMenuOpen(false)}
      className={`navbar-link ${location.pathname.startsWith(l.to) ? 'is-active' : ''}`}
    >
      {l.label}
    </Link>
  );
  const onPlatform = PLATFORM.some((l) => location.pathname === l.to || location.pathname.startsWith(l.to + '/'));

  // Highlight the section under the top bar: the lowest one whose top has passed it.
  useEffect(() => {
    const onScroll = () => {
      let current = '';
      let best = -Infinity;
      for (const { id } of NAV_ITEMS) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= 120 && top > best) [current, best] = [id, top];
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [minimal, home]);

  const goToSection = (sectionId) => {
    setMenuOpen(false);
    if (location.pathname !== '/' && !document.getElementById(sectionId)) {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        window.scrollTo({ top: el ? el.offsetTop : 0, behavior: 'smooth' });
      }, 100);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset, behavior: 'smooth' });
    }
  };

  return (
    <nav className="navbar tb-glass">
      <div className="navbar-inner container">
        <button className="navbar-brand" onClick={() => goToSection('hero')}>
          <Logo size={28} />
          <span className="navbar-wordmark">TrendBag</span>
        </button>

        <div className={`navbar-menu ${menuOpen ? 'is-open' : ''}`}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`navbar-link ${activeSection === item.id ? 'is-active' : ''}`}
              onClick={() => goToSection(item.id)}
            >
              {item.label}
            </button>
          ))}
          {routeLink(ATLAS_LINK)}
          <div
            className={`navbar-drop ${platformOpen ? 'is-open' : ''}`}
            onMouseEnter={() => setPlatformOpen(true)}
            onMouseLeave={() => setPlatformOpen(false)}
          >
            <button
              type="button"
              className={`navbar-link navbar-drop-btn ${onPlatform ? 'is-active' : ''}`}
              aria-expanded={platformOpen}
              aria-controls="platform-menu"
              onClick={() => setPlatformOpen((o) => !o)}
            >
              Platform
              <svg className="navbar-chev" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
                <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="navbar-drop-panel" id="platform-menu">
              <ul>
                {PLATFORM.map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      className="navbar-drop-item"
                      onClick={(e) => {
                        e.currentTarget.blur(); // drop :focus-within so the panel closes
                        setMenuOpen(false);
                        setPlatformOpen(false);
                      }}
                    >
                      <PageIcon path={l.to} />
                      <span>
                        <strong>{l.label}</strong>
                        <small>{l.note}</small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {ROUTE_LINKS.map(routeLink)}
        </div>

        <div className="navbar-actions">
          <button className="navbar-icon-btn" onClick={toggleTheme} aria-label="Toggle colour theme">
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
              </svg>
            )}
          </button>

          {cta.href.startsWith('http') ? (
            <a className="navbar-cta" href={cta.href} target="_blank" rel="noopener noreferrer">{cta.label}<svg className="navbar-cta-arrow" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></a>
          ) : (
            <button className="navbar-cta" onClick={() => goToSection('contact')}>{cta.label}<svg className="navbar-cta-arrow" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M4.5 2.5 8 6l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></button>
          )}

          <button
            className="navbar-icon-btn navbar-burger"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
