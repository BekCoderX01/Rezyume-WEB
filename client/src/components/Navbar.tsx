import { useState } from 'react';
import { Lock, LockOpen, Menu, Moon, Sun, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { PROFILE_DATA } from '../data/profile.ts';

export function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { authenticated, openModal } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = () => {
    setMenuOpen(false);
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#hero" className="brand-link" onClick={handleNavClick}>
          <span className="brand-mark" aria-hidden="true">
            {PROFILE_DATA.shortMonogram}
          </span>
          <span className="brand-text">
            <span className="brand-name">{t.nav.brandName}</span>
            <span className="brand-subtitle">{t.nav.brandSubtitle}</span>
          </span>
        </a>

        <nav
          id="primary-navigation"
          className={`primary-nav${menuOpen ? ' is-open' : ''}`}
          aria-label={t.nav.brandName}
        >
          {PROFILE_DATA.navOrder.map((sectionId) => (
            <a
              key={sectionId}
              href={`#${sectionId}`}
              className="nav-link"
              onClick={handleNavClick}
            >
              {t.nav.links[sectionId]}
            </a>
          ))}
        </nav>

        <div className="header-controls">
          <div
            className="lang-toggle"
            data-testid="lang-toggle"
            role="group"
            aria-label={t.nav.langLabel}
          >
            <button
              type="button"
              data-testid="lang-uz"
              className={`lang-btn${lang === 'uz' ? ' is-active' : ''}`}
              aria-pressed={lang === 'uz'}
              onClick={() => setLang('uz')}
            >
              UZ
            </button>
            <button
              type="button"
              data-testid="lang-en"
              className={`lang-btn${lang === 'en' ? ' is-active' : ''}`}
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
            >
              EN
            </button>
          </div>

          <button
            type="button"
            data-testid="theme-toggle"
            className="icon-btn"
            onClick={toggleTheme}
            aria-pressed={theme === 'dark'}
            aria-label={theme === 'dark' ? t.nav.themeToLight : t.nav.themeToDark}
            title={theme === 'dark' ? t.nav.themeToLight : t.nav.themeToDark}
          >
            {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
          </button>

          <button
            type="button"
            data-testid="owner-auth-trigger"
            data-locked={authenticated ? 'false' : 'true'}
            className="icon-btn owner-trigger-btn"
            onClick={() => openModal(null)}
            aria-label={authenticated ? t.nav.ownerUnlocked : t.nav.ownerLocked}
            title={authenticated ? t.nav.ownerUnlocked : t.nav.ownerLocked}
          >
            {authenticated ? (
              <LockOpen size={15} aria-hidden="true" />
            ) : (
              <Lock size={15} aria-hidden="true" />
            )}
            <span className="owner-trigger-label">
              {authenticated ? t.nav.ownerUnlocked : t.nav.ownerLocked}
            </span>
          </button>

          <button
            type="button"
            data-testid="mobile-menu-toggle"
            className="icon-btn mobile-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            aria-label={menuOpen ? t.nav.menuClose : t.nav.menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
