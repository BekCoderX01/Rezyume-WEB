import { ArrowDown, Briefcase, CodeXml, Mail, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';
import { ThreeHeroScene } from './ThreeHeroScene.tsx';
import { Tilt3DCard } from './Tilt3DCard.tsx';

export function HeroSection() {
  const { t } = useLanguage();
  const { theme } = useTheme();

  return (
    <section id="hero" className="hero-section scene-3d-section">
      <div className="container hero-grid">
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={14} aria-hidden="true" />
            <span>{t.hero.badge}</span>
          </div>

          <p className="hero-greeting">{t.hero.greeting}</p>
          <h1 className="hero-title">{t.hero.name}</h1>

          <div className="hero-roles">
            <span className="role-pill">
              <Briefcase size={15} aria-hidden="true" />
              <span>{t.hero.roles[0]}</span>
            </span>
            <span className="role-pill">
              <CodeXml size={15} aria-hidden="true" />
              <span>{t.hero.roles[1]}</span>
            </span>
          </div>

          <p className="hero-tagline">{t.hero.tagline}</p>

          <div className="hero-actions">
            <a href="#about" className="btn btn-primary">
              <span>{t.hero.ctaAbout}</span>
              <ArrowDown size={16} aria-hidden="true" />
            </a>
            <a href="#resume" className="btn btn-secondary">
              <span>{t.hero.ctaResume}</span>
            </a>
            <a href="#contact" className="btn btn-secondary">
              <Mail size={16} aria-hidden="true" />
              <span>{t.hero.ctaContact}</span>
            </a>
          </div>
        </div>

        <Tilt3DCard className="hero-visual-panel" interactive={false}>
          <ThreeHeroScene theme={theme} ariaLabel={t.hero.webglLabel} />
        </Tilt3DCard>
      </div>
    </section>
  );
}
