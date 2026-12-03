import {
  Award,
  Briefcase,
  Check,
  Download,
  FileText,
  GraduationCap,
  Languages,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { PROFILE_DATA } from '../data/profile.ts';
import { Tilt3DCard } from './Tilt3DCard.tsx';

export function ResumeSection() {
  const { t } = useLanguage();
  const { authenticated, downloadingDoc, downloadErrorDoc, downloadDocument } = useAuth();

  const isDownloading = downloadingDoc === 'resume';
  const buttonLabel = isDownloading
    ? t.resume.downloadingLabel
    : authenticated
      ? t.resume.downloadLabel
      : t.resume.lockedDownloadLabel;

  return (
    <section id="resume" className="section-block scene-3d-section">
      <div className="container">
        <div className="section-header">
          <div className="section-heading-group">
            <p className="section-eyebrow">
              <FileText size={13} aria-hidden="true" />
              <span>{t.resume.eyebrow}</span>
            </p>
            <h2 className="section-title">{t.resume.title}</h2>
            <p className="section-subtitle">{t.resume.subtitle}</p>
          </div>

          <div>
            <button
              type="button"
              data-testid="download-resume-btn"
              data-locked={authenticated ? 'false' : 'true'}
              className="btn btn-download"
              aria-label={buttonLabel}
              onClick={() => void downloadDocument('resume')}
            >
              {authenticated ? (
                <Download size={16} aria-hidden="true" />
              ) : (
                <Lock size={16} aria-hidden="true" />
              )}
              <span>{buttonLabel}</span>
            </button>
            {downloadErrorDoc === 'resume' ? (
              <p className="auth-error-banner" role="alert" style={{ marginTop: '0.5rem' }}>
                {t.ownerAuth.downloadError}
              </p>
            ) : null}
          </div>
        </div>

        <div className="resume-grid">
          <div className="resume-column">
            <Tilt3DCard className="resume-card" as="article">
              <h3 className="card-heading">
                <Briefcase size={20} aria-hidden="true" />
                <span>{t.resume.experience.heading}</span>
              </h3>
              <div className="timeline-list">
                {t.resume.experience.items.map((exp) => (
                  <div key={exp.id} className="timeline-item">
                    <span className="timeline-period">{exp.period}</span>
                    <h4 className="timeline-role">{exp.role}</h4>
                    <div className="timeline-org">{exp.organization}</div>
                    <p className="timeline-summary">{exp.summary}</p>
                  </div>
                ))}
              </div>
            </Tilt3DCard>
          </div>

          <div className="resume-column">
            <Tilt3DCard className="resume-card" as="article">
              <h3 className="card-heading">
                <GraduationCap size={20} aria-hidden="true" />
                <span>{t.resume.education.heading}</span>
              </h3>
              <div className="timeline-list">
                {t.resume.education.items.map((edu) => (
                  <div key={edu.id} className="timeline-item">
                    <span className="timeline-period">{edu.period}</span>
                    <h4 className="timeline-role">{edu.institution}</h4>
                    <p className="timeline-summary">{edu.program}</p>
                  </div>
                ))}
              </div>
            </Tilt3DCard>

            <Tilt3DCard className="resume-card" as="article">
              <h3 className="card-heading">
                <Award size={20} aria-hidden="true" />
                <span>{t.resume.skills.heading}</span>
              </h3>
              <div className="skills-grid">
                {t.resume.skills.items.map((skill) => (
                  <span key={skill} className="skill-chip">
                    <Check size={14} aria-hidden="true" />
                    <span>{skill}</span>
                  </span>
                ))}
              </div>
            </Tilt3DCard>

            <Tilt3DCard className="resume-card" as="article">
              <h3 className="card-heading">
                <Languages size={20} aria-hidden="true" />
                <span>{t.resume.languages.heading}</span>
              </h3>
              <div className="language-list">
                {t.resume.languages.items.map((langItem) => {
                  const meter = PROFILE_DATA.languageMeters.find((m) => m.id === langItem.id);
                  const percent = meter ? meter.percent : 70;
                  return (
                    <div key={langItem.id}>
                      <div className="language-header">
                        <span className="language-name">{langItem.name}</span>
                        <span className="language-meta">
                          {langItem.level} • {langItem.percentLabel}
                        </span>
                      </div>
                      <div
                        className="language-bar-track"
                        role="progressbar"
                        aria-label={langItem.name}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percent}
                      >
                        <div className="language-bar-fill" style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </Tilt3DCard>
          </div>
        </div>
      </div>
    </section>
  );
}
