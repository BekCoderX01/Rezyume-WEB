import { User } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext.tsx';
import { PROFILE_DATA } from '../data/profile.ts';
import { Tilt3DCard } from './Tilt3DCard.tsx';

export function AboutSection() {
  const { t } = useLanguage();

  return (
    <section id="about" className="section-block scene-3d-section">
      <div className="container">
        <div className="section-header">
          <div className="section-heading-group">
            <p className="section-eyebrow">
              <User size={13} aria-hidden="true" />
              <span>{t.about.eyebrow}</span>
            </p>
            <h2 className="section-title">{t.about.title}</h2>
            <p className="section-subtitle">{t.about.subtitle}</p>
          </div>
        </div>

        <div className="about-grid">
          <Tilt3DCard className="portrait-card">
            <div className="portrait-frame">
              <img
                src={PROFILE_DATA.portrait.src}
                width={PROFILE_DATA.portrait.width}
                height={PROFILE_DATA.portrait.height}
                alt={t.hero.portraitAlt}
                data-testid={PROFILE_DATA.portrait.dataTestId}
                className="portrait-img object-cover object-top"
                loading="eager"
              />
            </div>
            <p className="portrait-caption">{t.hero.portraitCaption}</p>
          </Tilt3DCard>

          <div className="about-details">
            <Tilt3DCard className="about-bio-card" as="article">
              {t.about.bioParagraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </Tilt3DCard>

            <div className="highlights-grid">
              {t.about.highlights.map((item) => (
                <Tilt3DCard key={item.label} className="highlight-card" as="article">
                  <div className="highlight-value">{item.value}</div>
                  <div className="highlight-label">{item.label}</div>
                  <div className="highlight-detail">{item.detail}</div>
                </Tilt3DCard>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
