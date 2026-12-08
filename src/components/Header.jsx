import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { id: 'home', key: 'home', to: '/' },
  { id: 'locations', key: 'locations', to: '/locations' },
  { id: 'about', key: 'about', to: '/about' },
  { id: 'services', key: 'services', to: '/services' },
  { id: 'contact', key: 'contact', to: '/contact' }
];

function BrightSunLogo() {
  return (
    <svg
      viewBox="0 0 218 64"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Bright Sun Outdoor Solutions"
    >
      <defs>
        <clipPath id="brightSunBClip">
          <path d="M 6 6 H 31 C 42 6 49 12 49 20 C 49 25 46 29 41 31 C 47 33 51 38 51 45 C 51 54 43 59 31 59 H 6 Z" />
        </clipPath>
      </defs>

      <g clipPath="url(#brightSunBClip)">
        <rect x="0" y="0" width="60" height="36" fill="#FBB025" />
        <circle cx="27" cy="31" r="11.5" fill="#FFFFFF" />
        <path d="M 0 32 Q 22 25 60 30 L 60 64 L 0 64 Z" fill="#0E2F56" />
        <path d="M 20 37 H 30 C 36 37 36 47 30 47 H 20 Z" fill="#FFFFFF" />
      </g>

      <text
        x="61"
        y="30"
        fontFamily="Poppins, sans-serif"
        fontWeight="800"
        fontSize="22"
        letterSpacing="0.6"
        fill="#0E2F56"
      >
        BRIGHT
      </text>
      <text
        x="61"
        y="54"
        fontFamily="Poppins, sans-serif"
        fontWeight="800"
        fontSize="22"
        letterSpacing="1.4"
        fill="#FBB025"
      >
        SUN
      </text>
    </svg>
  );
}

export default function Header() {
  const { dict, toggleLang, isAdmin, adminLogout } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const navLinks = NAV_ITEMS.map((item) => (
    <NavLink
      key={item.id}
      to={item.to}
      end={item.to === '/'}
      className={({ isActive }) => (isActive ? 'active' : '')}
    >
      {dict.nav[item.key]}
    </NavLink>
  ));

  return (
    <header className="site-header">
      <div className="header-inner">
        <button
          type="button"
          className="mobile-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Open navigation menu"
          aria-expanded={menuOpen}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <Link to="/" className="brand-logo" title={dict.brandFull}>
          <BrightSunLogo />
        </Link>

        <div className="header-right">
          <nav className="main-nav" aria-label="Primary Navigation">
            {navLinks}
          </nav>

          <button
            type="button"
            className="lang-switch-btn"
            onClick={toggleLang}
            aria-label={dict.langSwitchAria}
          >
            <span>{dict.langSwitchLabel}</span>
          </button>

          {isAdmin && (
            <div className="user-badge">
              <Link to="/admin">{dict.nav.admin}</Link>
              <button type="button" onClick={adminLogout}>
                {dict.nav.logout}
              </button>
            </div>
          )}
        </div>

        <div className="mobile-actions">
          <button
            type="button"
            className="lang-switch-btn"
            onClick={toggleLang}
            aria-label={dict.langSwitchAria}
          >
            <span>{dict.langSwitchLabel}</span>
          </button>

          {isAdmin && (
            <div className="user-badge">
              <Link to="/admin">{dict.nav.admin}</Link>
              <button type="button" onClick={adminLogout}>
                {dict.nav.logout}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
        <nav aria-label="Mobile Navigation">
          {navLinks}
          {isAdmin && (
            <>
              <NavLink to="/admin">{dict.nav.admin}</NavLink>
              <button type="button" onClick={adminLogout}>
                {dict.nav.logout}
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
