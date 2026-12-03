import { Download, FileText, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useLanguage } from '../context/LanguageContext.tsx';
import { PROFILE_DATA } from '../data/profile.ts';
import { Tilt3DCard } from './Tilt3DCard.tsx';

export function CoverLetterSection() {
  const { t } = useLanguage();
  const { authenticated, downloadingDoc, downloadErrorDoc, downloadDocument } = useAuth();

  const isDownloading = downloadingDoc === 'cover-letter';
  const buttonLabel = isDownloading
    ? t.coverLetter.downloadingLabel
    : authenticated
      ? t.coverLetter.downloadLabel
      : t.coverLetter.lockedDownloadLabel;

  return (
    <section id="cover-letter" className="section-block scene-3d-section">
      <div className="container">
        <div className="section-header">
          <div className="section-heading-group">
            <p className="section-eyebrow">
              <FileText size={13} aria-hidden="true" />
              <span>{t.coverLetter.eyebrow}</span>
            </p>
            <h2 className="section-title">{t.coverLetter.title}</h2>
            <p className="section-subtitle">{t.coverLetter.subtitle}</p>
          </div>

          <div>
            <button
              type="button"
              data-testid="download-cover-letter-btn"
              data-locked={authenticated ? 'false' : 'true'}
              className="btn btn-download"
              aria-label={buttonLabel}
              onClick={() => void downloadDocument('cover-letter')}
            >
              {authenticated ? (
                <Download size={16} aria-hidden="true" />
              ) : (
                <Lock size={16} aria-hidden="true" />
              )}
              <span>{buttonLabel}</span>
            </button>
            {downloadErrorDoc === 'cover-letter' ? (
              <p className="auth-error-banner" role="alert" style={{ marginTop: '0.5rem' }}>
                {t.ownerAuth.downloadError}
              </p>
            ) : null}
          </div>
        </div>

        <Tilt3DCard className="cover-letter-card" as="article">
          <div className="letter-top-meta">
            <span className="letter-author">{PROFILE_DATA.fullName.toUpperCase()}</span>
            <span className="letter-recipient">{t.coverLetter.recipientBadge}</span>
          </div>

          <p className="letter-salutation">{t.coverLetter.salutation}</p>

          <div className="letter-paragraphs">
            {t.coverLetter.paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="letter-signature">
            <p className="letter-closing">{t.coverLetter.closing}</p>
            <p className="letter-sign-name">{t.coverLetter.signature}</p>
          </div>
        </Tilt3DCard>
      </div>
    </section>
  );
}
